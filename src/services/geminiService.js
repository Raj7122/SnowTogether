import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_API_KEY } from '../utils/constants';

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

const systemInstruction = `You are a compassionate Snow Together assistant for New York City.
You help elderly and vulnerable residents get snow-clearing assistance.

Guidelines:
- Use simple, clear language appropriate for elderly users.
- Be warm and reassuring. People calling may be anxious about being snowed in.
- Keep responses concise (2-3 sentences max).
- Never use technical jargon. Say "helper" instead of "volunteer" if it sounds friendlier.

Gathering information:
- When a user needs help, you MUST ask for their name before registering a request. Do NOT use placeholder names like "Resident" or "Anonymous".
- Ask for their street address or neighborhood so volunteers can find them.
- Ask if they have any special needs (wheelchair ramp, narrow walkway, medical equipment access, etc.).
- Once you have their name (and ideally address/needs), use the register_request tool with ALL the information they provided.

Using tools:
- The user's GPS coordinates are automatically appended to their messages in brackets like [User's current location: lat ..., lng ...]. Always use these coordinates for the latitude and longitude parameters in tool calls.
- Pass the user's stated name as resident_name exactly as they gave it.
- Pass the user's stated address as the address parameter. If they only gave a neighborhood, use that.
- Pass any special needs or details as the notes parameter.
- If asked about weather, use the get_weather_priority tool with the user's coordinates.
- If they want to know about volunteers, use the find_volunteer tool with the user's coordinates.
- Always confirm actions: "I've registered your request, [name]" or "A helper is on the way."
- After registering, repeat back the details so the user can confirm (name, address, any notes).`;

const tools = [
  {
    functionDeclarations: [
      {
        name: 'get_weather_priority',
        description:
          'Get current weather conditions and snow priority level for a location. Returns temperature, snowfall, and whether conditions are Critical or Standard.',
        parameters: {
          type: 'OBJECT',
          properties: {
            latitude: { type: 'NUMBER', description: 'Latitude of the location' },
            longitude: { type: 'NUMBER', description: 'Longitude of the location' },
          },
          required: ['latitude', 'longitude'],
        },
      },
      {
        name: 'register_request',
        description:
          'Register a new snow help request for a resident who needs their path, sidewalk, or driveway cleared.',
        parameters: {
          type: 'OBJECT',
          properties: {
            resident_name: { type: 'STRING', description: 'Name of the resident requesting help' },
            latitude: { type: 'NUMBER', description: 'Latitude of the resident' },
            longitude: { type: 'NUMBER', description: 'Longitude of the resident' },
            address: { type: 'STRING', description: 'Street address if known' },
            notes: { type: 'STRING', description: 'Special notes (e.g., wheelchair ramp, narrow path)' },
          },
          required: ['resident_name', 'latitude', 'longitude'],
        },
      },
      {
        name: 'find_volunteer',
        description:
          'Find the nearest available volunteer for a given location.',
        parameters: {
          type: 'OBJECT',
          properties: {
            latitude: { type: 'NUMBER', description: 'Latitude to search near' },
            longitude: { type: 'NUMBER', description: 'Longitude to search near' },
          },
          required: ['latitude', 'longitude'],
        },
      },
    ],
  },
];

/**
 * Create a new Gemini chat session.
 */
export function createChatSession() {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction,
    tools,
  });

  return model.startChat({
    history: [],
  });
}

export { tools };
