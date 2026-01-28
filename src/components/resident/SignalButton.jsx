import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useGeolocation } from '../../hooks/useGeolocation';
import { fetchWeather } from '../../services/weatherService';
import { reverseGeocode } from '../../services/mapboxService';
import { v4 as uuidv4 } from 'uuid';

export default function SignalButton() {
  const { dispatch } = useApp();
  const { getLocation } = useGeolocation();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSignal = async () => {
    if (loading || sent) return;
    setLoading(true);

    try {
      const loc = await getLocation();
      dispatch({ type: 'SET_RESIDENT_LOCATION', payload: loc });

      const [weather, geocodedAddress] = await Promise.all([
        fetchWeather(loc.lat, loc.lng),
        reverseGeocode(loc.lat, loc.lng),
      ]);

      const request = {
        id: uuidv4(),
        residentName: 'Resident',
        location: {
          lat: loc.lat,
          lng: loc.lng,
          address: geocodedAddress || 'New York, NY',
        },
        urgency: weather.priority,
        weatherContext: {
          snowfall: `${weather.snowfall.toFixed(1)}"`,
          temp: `${Math.round(weather.temperature)}°F`,
        },
        status: 'pending',
        notes: '',
        timestamp: Date.now(),
      };

      dispatch({ type: 'ADD_REQUEST', payload: request });

      dispatch({
        type: 'CACHE_WEATHER',
        payload: {
          key: `${loc.lat.toFixed(4)},${loc.lng.toFixed(4)}`,
          data: weather,
        },
      });

      setSent(true);
    } catch (err) {
      console.error('Signal error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSignal}
      disabled={loading}
      className={`w-full py-6 rounded-2xl text-2xl font-bold transition-all cursor-pointer ${
        sent
          ? 'bg-green-700 text-green-100'
          : loading
          ? 'bg-red-800 text-red-200 opacity-80'
          : 'bg-red-600 text-white hover:bg-red-500 animate-pulse-ring shadow-lg shadow-red-900/50'
      }`}
    >
      {sent ? (
        <span>Help Request Sent</span>
      ) : loading ? (
        <span className="flex items-center justify-center gap-3">
          <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Locating & checking weather...
        </span>
      ) : (
        <span>I Need Help</span>
      )}
    </button>
  );
}
