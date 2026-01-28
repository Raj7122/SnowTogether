import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  initMap,
  addHeatmapLayer,
  addRequestMarkers,
  fitToRequests,
} from '../../services/mapboxService';

export default function HeatmapView() {
  const { state } = useApp();
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const mapLoaded = useRef(false);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = initMap(mapContainer.current, {
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-73.95, 40.75],
      zoom: 11,
    });

    mapRef.current = map;

    map.on('load', () => {
      mapLoaded.current = true;
      if (state.requests.length > 0) {
        addHeatmapLayer(map, state.requests);
        addRequestMarkers(map, state.requests);
        fitToRequests(map, state.requests);
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      mapLoaded.current = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update map data when requests change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded.current) return;

    addHeatmapLayer(map, state.requests);
    addRequestMarkers(map, state.requests);
    fitToRequests(map, state.requests);
  }, [state.requests]);

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">Request Heatmap</h3>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-critical-pulse" />
            Critical
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Standard
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            Matched
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            Completed
          </span>
        </div>
      </div>
      <div ref={mapContainer} className="h-[400px]" />
    </div>
  );
}
