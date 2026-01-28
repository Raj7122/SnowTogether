import { useState, useRef, useCallback } from 'react';
import { createChatSession } from '../services/geminiService';
import { fetchWeather } from '../services/weatherService';
import { reverseGeocode, forwardGeocode } from '../services/mapboxService';
import { haversine } from '../services/haversine';
import { useApp } from '../context/AppContext';
import { DEFAULT_LOCATION } from '../utils/constants';
import { v4 as uuidv4 } from 'uuid';

/**
 * Hook that manages a Gemini chat session with recursive tool-call handling.
 */
export function useGemini() {
  const { state, dispatch } = useApp();
  const chatRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // Keep refs to always-current values so async callbacks never go stale
  const stateRef = useRef(state);
  stateRef.current = state;
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  // Initialize chat session lazily
  const getChat = useCallback(() => {
    if (!chatRef.current) {
      chatRef.current = createChatSession();
    }
    return chatRef.current;
  }, []);

  /**
   * Execute a tool call locally and return the result.
   * Uses refs so it always reads the latest state/dispatch.
   */
  async function executeTool(name, args) {
    const currentDispatch = dispatchRef.current;
    const currentState = stateRef.current;

    switch (name) {
      case 'get_weather_priority': {
        const weather = await fetchWeather(args.latitude, args.longitude);
        return {
          temperature: `${Math.round(weather.temperature)}°F`,
          snowfall: `${weather.snowfall.toFixed(1)} inches`,
          priority: weather.priority,
        };
      }

      case 'register_request': {
        // If Gemini provided an address, forward-geocode it to get
        // accurate lat/lng that match the actual street address.
        // Otherwise reverse-geocode the GPS coords into an address.
        let lat = args.latitude;
        let lng = args.longitude;
        let address = args.address || null;

        if (address) {
          const geo = await forwardGeocode(address);
          if (geo) {
            lat = geo.lat;
            lng = geo.lng;
            address = geo.placeName;
          }
        } else {
          address = await reverseGeocode(lat, lng);
        }
        address = address || 'New York, NY';

        const weather = await fetchWeather(lat, lng);
        const request = {
          id: uuidv4(),
          residentName: args.resident_name || 'Anonymous',
          location: {
            lat,
            lng,
            address,
          },
          urgency: weather.priority,
          weatherContext: {
            snowfall: `${weather.snowfall.toFixed(1)}"`,
            temp: `${Math.round(weather.temperature)}°F`,
          },
          status: 'pending',
          notes: args.notes || '',
          timestamp: Date.now(),
        };
        currentDispatch({ type: 'ADD_REQUEST', payload: request });
        return {
          success: true,
          requestId: request.id,
          residentName: request.residentName,
          address: request.location.address,
          notes: request.notes,
          priority: request.urgency,
          message: `Request registered for ${request.residentName} at ${address} with ${request.urgency} priority.${request.notes ? ' Notes: ' + request.notes : ''}`,
        };
      }

      case 'find_volunteer': {
        const available = currentState.volunteers.filter((v) => v.status === 'available');
        if (available.length === 0) {
          return { found: false, message: 'No volunteers are currently available.' };
        }
        const sorted = available
          .map((v) => ({
            ...v,
            distance: haversine(
              args.latitude,
              args.longitude,
              v.currentLocation.lat,
              v.currentLocation.lng
            ),
          }))
          .sort((a, b) => a.distance - b.distance);

        const nearest = sorted[0];
        return {
          found: true,
          volunteerName: nearest.name,
          distance: `${nearest.distance.toFixed(1)} miles`,
          totalAvailable: available.length,
        };
      }

      default:
        return { error: `Unknown tool: ${name}` };
    }
  }

  /**
   * Process a response that may contain function calls.
   * Recursively handles tool calls until a text response is returned.
   */
  async function processResponse(response) {
    const candidate = response.response.candidates?.[0];
    if (!candidate) return 'I apologize, I could not process that. Please try again.';

    const parts = candidate.content?.parts || [];

    // Check for function calls
    const functionCalls = parts.filter((p) => p.functionCall);

    if (functionCalls.length > 0) {
      // Execute all tool calls
      const toolResults = [];
      for (const part of functionCalls) {
        const { name, args } = part.functionCall;
        const result = await executeTool(name, args);
        toolResults.push({
          functionResponse: {
            name,
            response: result,
          },
        });
      }

      // Send tool results back to Gemini
      const chat = getChat();
      const followUp = await chat.sendMessage(toolResults);
      // Recursively process (may trigger more tool calls)
      return processResponse(followUp);
    }

    // Extract text response
    const text = parts
      .filter((p) => p.text)
      .map((p) => p.text)
      .join('');
    return text || 'I\'m here to help. Could you tell me more about what you need?';
  }

  /**
   * Send a user message and get an AI response.
   */
  const sendMessage = useCallback(
    async (userText) => {
      setLoading(true);

      const currentDispatch = dispatchRef.current;
      const currentLocation = stateRef.current.residentLocation;

      // Add user message
      currentDispatch({
        type: 'ADD_CHAT_MESSAGE',
        payload: { role: 'user', text: userText, timestamp: Date.now() },
      });

      try {
        const chat = getChat();

        // Always include location context (fallback to Times Square)
        const loc = currentLocation || { lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng };
        let messageText = userText;
        messageText += `\n[User's current location: lat ${loc.lat}, lng ${loc.lng}]`;

        const result = await chat.sendMessage(messageText);
        const responseText = await processResponse(result);

        dispatchRef.current({
          type: 'ADD_CHAT_MESSAGE',
          payload: { role: 'assistant', text: responseText, timestamp: Date.now() },
        });

        return responseText;
      } catch (err) {
        const errorMsg = 'I\'m having trouble connecting right now. Please try again in a moment.';
        dispatchRef.current({
          type: 'ADD_CHAT_MESSAGE',
          payload: { role: 'assistant', text: errorMsg, timestamp: Date.now() },
        });
        console.error('Gemini error:', err);
        return errorMsg;
      } finally {
        setLoading(false);
      }
    },
    [getChat]
  );

  const resetChat = useCallback(() => {
    chatRef.current = null;
    dispatchRef.current({ type: 'CLEAR_CHAT' });
  }, []);

  return { sendMessage, resetChat, loading };
}
