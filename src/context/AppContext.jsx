import { createContext, useContext, useReducer } from 'react';
import mockVolunteers from '../data/mockVolunteers';
import { PERSONAS } from '../utils/constants';

const AppContext = createContext(null);

const initialState = {
  persona: PERSONAS.RESIDENT,
  requests: [],
  volunteers: [...mockVolunteers],
  chatMessages: [],
  activeTask: null, // { requestId, volunteerId } — currently navigating
  residentLocation: null,
  weatherCache: {}, // keyed by "lat,lng"
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PERSONA':
      return { ...state, persona: action.payload };

    case 'ADD_REQUEST':
      return { ...state, requests: [...state.requests, action.payload] };

    case 'UPDATE_REQUEST':
      return {
        ...state,
        requests: state.requests.map((r) =>
          r.id === action.payload.id ? { ...r, ...action.payload } : r
        ),
      };

    case 'SET_RESIDENT_LOCATION':
      return { ...state, residentLocation: action.payload };

    case 'ADD_CHAT_MESSAGE':
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload],
      };

    case 'CLEAR_CHAT':
      return { ...state, chatMessages: [] };

    case 'ACCEPT_TASK':
      return {
        ...state,
        activeTask: {
          requestId: action.payload.requestId,
          volunteerId: action.payload.volunteerId,
        },
        requests: state.requests.map((r) =>
          r.id === action.payload.requestId
            ? { ...r, status: 'matched', volunteerId: action.payload.volunteerId }
            : r
        ),
        volunteers: state.volunteers.map((v) =>
          v.id === action.payload.volunteerId
            ? { ...v, status: 'busy' }
            : v
        ),
      };

    case 'COMPLETE_TASK':
      return {
        ...state,
        activeTask: null,
        requests: state.requests.map((r) =>
          r.id === action.payload.requestId
            ? { ...r, status: 'completed' }
            : r
        ),
        volunteers: state.volunteers.map((v) =>
          v.id === action.payload.volunteerId
            ? { ...v, status: 'available' }
            : v
        ),
      };

    case 'UPDATE_VOLUNTEER':
      return {
        ...state,
        volunteers: state.volunteers.map((v) =>
          v.id === action.payload.id ? { ...v, ...action.payload } : v
        ),
      };

    case 'CACHE_WEATHER':
      return {
        ...state,
        weatherCache: {
          ...state.weatherCache,
          [action.payload.key]: action.payload.data,
        },
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
