import { useState, useCallback } from 'react';
import { DEFAULT_LOCATION } from '../utils/constants';

/**
 * Hook to get the user's geolocation with a fallback to Times Square.
 */
export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getLocation = useCallback(() => {
    return new Promise((resolve) => {
      setLoading(true);
      setError(null);

      if (!navigator.geolocation) {
        setError('Geolocation not supported');
        const fallback = { lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng };
        setLocation(fallback);
        setLoading(false);
        resolve(fallback);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setLocation(loc);
          setLoading(false);
          resolve(loc);
        },
        () => {
          setError('Location denied — using default NYC location');
          const fallback = { lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng };
          setLocation(fallback);
          setLoading(false);
          resolve(fallback);
        },
        { enableHighAccuracy: false, timeout: 8000 }
      );
    });
  }, []);

  return { location, loading, error, getLocation };
}
