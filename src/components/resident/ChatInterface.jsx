import { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useGemini } from '../../hooks/useGemini';
import { useGeolocation } from '../../hooks/useGeolocation';
import ChatBubble from './ChatBubble';

export default function ChatInterface() {
  const { state, dispatch } = useApp();
  const { sendMessage, loading } = useGemini();
  const { getLocation } = useGeolocation();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const locationFetched = useRef(false);

  // Auto-acquire geolocation on mount so chat always has coordinates
  useEffect(() => {
    if (!state.residentLocation && !locationFetched.current) {
      locationFetched.current = true;
      getLocation().then((loc) => {
        dispatch({ type: 'SET_RESIDENT_LOCATION', payload: loc });
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatMessages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    await sendMessage(text);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col flex-1 bg-slate-900 rounded-xl overflow-hidden border border-slate-700">
      {/* Chat header */}
      <div className="bg-slate-800 px-4 py-3 border-b border-slate-700">
        <h3 className="text-base font-semibold text-white">Snow Together Assistant</h3>
        <p className="text-sm text-slate-400">Ask me anything about snow help services</p>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 min-h-[300px] max-h-[50vh]">
        {state.chatMessages.length === 0 && (
          <div className="text-center text-slate-500 mt-8">
            <p className="text-xl mb-2">Hello! I'm here to help.</p>
            <p className="text-base">Type a message or press the Signal button above.</p>
          </div>
        )}
        {state.chatMessages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}
        {loading && (
          <div className="flex justify-start mb-3">
            <div className="bg-slate-700 rounded-2xl px-4 py-3 rounded-bl-md">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2.5 h-2.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2.5 h-2.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-800 border-t border-slate-700 flex gap-2">
        <button
          type="button"
          className="p-2.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors flex-shrink-0 cursor-pointer"
          title="Voice input (simulated)"
          onClick={() => {
            setInput('I need help clearing snow from my walkway');
            inputRef.current?.focus();
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </button>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 bg-slate-700 text-white text-lg px-4 py-2.5 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500 placeholder-slate-400"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  );
}
