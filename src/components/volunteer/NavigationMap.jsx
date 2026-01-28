import { useEffect, useRef, useState } from 'react';
import { initMap, renderRoute } from '../../services/mapboxService';

export default function NavigationMap({ origin, destination, onComplete }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = initMap(mapContainer.current, {
      center: [origin.lng, origin.lat],
      zoom: 13,
    });

    mapRef.current = map;

    map.on('load', async () => {
      try {
        const info = await renderRoute(map, origin, destination);
        setRouteInfo(info);
      } catch (err) {
        console.error('Route error:', err);
        setError('Could not load route. Proceeding to location.');
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [origin, destination]);

  return (
    <div className="flex flex-col h-full">
      {/* Route info bar */}
      <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center justify-between">
        <div>
          {routeInfo ? (
            <p className="text-white font-medium">
              {routeInfo.distance} &middot; ~{routeInfo.duration} walk
            </p>
          ) : error ? (
            <p className="text-amber-400 text-sm">{error}</p>
          ) : (
            <p className="text-slate-400 text-sm">Loading route...</p>
          )}
        </div>
        <button
          onClick={onComplete}
          className="px-6 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg font-semibold transition-colors cursor-pointer"
        >
          Mark Complete
        </button>
      </div>

      {/* Map */}
      <div ref={mapContainer} className="flex-1 min-h-[400px]" />
    </div>
  );
}
