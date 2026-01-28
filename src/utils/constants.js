export const PERSONAS = {
  RESIDENT: 'resident',
  VOLUNTEER: 'volunteer',
  COORDINATOR: 'coordinator',
};

export const REQUEST_STATUS = {
  PENDING: 'pending',
  MATCHED: 'matched',
  COMPLETED: 'completed',
};

export const VOLUNTEER_STATUS = {
  AVAILABLE: 'available',
  BUSY: 'busy',
};

export const URGENCY = {
  STANDARD: 'Standard',
  CRITICAL: 'Critical',
};

// Times Square fallback coordinates
export const DEFAULT_LOCATION = {
  lat: 40.758,
  lng: -73.9855,
  address: 'Times Square, New York, NY',
};

export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';

export const SNOW_CRITICAL_INCHES = 4;
export const TEMP_CRITICAL_F = 0;
