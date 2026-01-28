import mapboxgl from 'mapbox-gl';
import { MAPBOX_TOKEN } from '../utils/constants';

mapboxgl.accessToken = MAPBOX_TOKEN;

/**
 * Initialize a Mapbox map in a container element.
 */
export function initMap(container, options = {}) {
  const map = new mapboxgl.Map({
    container,
    style: options.style || 'mapbox://styles/mapbox/dark-v11',
    center: options.center || [-73.9857, 40.7484], // NYC default
    zoom: options.zoom || 11,
    ...options,
  });

  map.addControl(new mapboxgl.NavigationControl(), 'top-right');
  return map;
}

/**
 * Add a heatmap layer for request locations.
 * @param {mapboxgl.Map} map
 * @param {Array} requests - array of { location: {lat, lng}, urgency }
 */
export function addHeatmapLayer(map, requests) {
  const sourceId = 'requests-heat';
  const layerId = 'requests-heatmap';

  const geojson = {
    type: 'FeatureCollection',
    features: requests.map((r) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [r.location.lng, r.location.lat],
      },
      properties: {
        urgency: r.urgency === 'Critical' ? 1 : 0.4,
      },
    })),
  };

  if (map.getSource(sourceId)) {
    map.getSource(sourceId).setData(geojson);
  } else {
    map.addSource(sourceId, { type: 'geojson', data: geojson });
    map.addLayer({
      id: layerId,
      type: 'heatmap',
      source: sourceId,
      paint: {
        'heatmap-weight': ['get', 'urgency'],
        'heatmap-intensity': 1.5,
        'heatmap-radius': 30,
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0, 'rgba(0,0,0,0)',
          0.2, 'rgba(254,178,76,0.6)',
          0.4, 'rgba(253,141,60,0.7)',
          0.6, 'rgba(252,78,42,0.8)',
          0.8, 'rgba(227,26,28,0.9)',
          1, 'rgba(189,0,38,1)',
        ],
        'heatmap-opacity': 0.8,
      },
    });
  }
}

/**
 * Add point markers for all requests.
 * Critical = pulsing red, Standard = amber, completed/matched shown differently.
 * Popups show the same info the volunteer sees on their TaskCard.
 */
export function addRequestMarkers(map, requests) {
  // Remove existing markers
  const existing = document.querySelectorAll('.request-marker');
  existing.forEach((el) => el.remove());

  requests.forEach((r) => {
    const isCritical = r.urgency === 'Critical';
    const isCompleted = r.status === 'completed';
    const isMatched = r.status === 'matched';

    const el = document.createElement('div');
    el.className = 'request-marker';

    let bg = isCritical ? '#ef4444' : '#f59e0b';
    let border = isCritical ? '#fff' : '#fbbf24';
    let anim = isCritical ? 'animation: critical-pulse 2s ease-out infinite;' : '';

    if (isCompleted) {
      bg = '#22c55e';
      border = '#86efac';
      anim = '';
    } else if (isMatched) {
      bg = '#a855f7';
      border = '#c084fc';
      anim = '';
    }

    el.style.cssText = `
      width: 16px;
      height: 16px;
      background: ${bg};
      border-radius: 50%;
      border: 2px solid ${border};
      cursor: pointer;
      ${anim}
      box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
    `;

    const statusLabel = r.status.charAt(0).toUpperCase() + r.status.slice(1);
    const notes = r.notes ? `<br/><em style="color:#64748b;">"${r.notes}"</em>` : '';

    new mapboxgl.Marker({ element: el })
      .setLngLat([r.location.lng, r.location.lat])
      .setPopup(
        new mapboxgl.Popup({ offset: 12, maxWidth: '260px' }).setHTML(
          `<div style="color:#1e293b;font-size:13px;line-height:1.5;">
            <strong style="font-size:14px;">${r.residentName}</strong><br/>
            <span style="color:#475569;">${r.location.address}</span><br/>
            <span style="font-weight:600;color:${isCritical ? '#dc2626' : '#d97706'};">${r.urgency}</span>
            &middot; ${statusLabel}<br/>
            Snow: ${r.weatherContext?.snowfall || 'N/A'} &middot;
            Temp: ${r.weatherContext?.temp || 'N/A'}
            ${notes}
          </div>`
        )
      )
      .addTo(map);
  });
}

/**
 * Fit map bounds to encompass all request locations.
 */
export function fitToRequests(map, requests) {
  if (requests.length === 0) return;
  if (requests.length === 1) {
    map.flyTo({
      center: [requests[0].location.lng, requests[0].location.lat],
      zoom: 14,
    });
    return;
  }
  const bounds = new mapboxgl.LngLatBounds();
  requests.forEach((r) => bounds.extend([r.location.lng, r.location.lat]));
  map.fitBounds(bounds, { padding: 60 });
}

/**
 * Fetch and render a route between two points using Mapbox Directions API.
 */
export async function renderRoute(map, origin, destination) {
  const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?geometries=geojson&overview=full&access_token=${MAPBOX_TOKEN}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Directions fetch failed');
  const data = await res.json();

  const route = data.routes?.[0];
  if (!route) throw new Error('No route found');

  const sourceId = 'route';
  const layerId = 'route-line';

  if (map.getSource(sourceId)) {
    map.getSource(sourceId).setData({
      type: 'Feature',
      geometry: route.geometry,
    });
  } else {
    map.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: route.geometry,
      },
    });

    map.addLayer({
      id: layerId,
      type: 'line',
      source: sourceId,
      paint: {
        'line-color': '#3b82f6',
        'line-width': 5,
        'line-opacity': 0.85,
      },
    });
  }

  // Add origin and destination markers
  new mapboxgl.Marker({ color: '#22c55e' })
    .setLngLat([origin.lng, origin.lat])
    .setPopup(new mapboxgl.Popup().setText('Your location'))
    .addTo(map);

  new mapboxgl.Marker({ color: '#ef4444' })
    .setLngLat([destination.lng, destination.lat])
    .setPopup(new mapboxgl.Popup().setText('Resident location'))
    .addTo(map);

  // Fit bounds
  const coords = route.geometry.coordinates;
  const bounds = coords.reduce(
    (b, c) => b.extend(c),
    new mapboxgl.LngLatBounds(coords[0], coords[0])
  );
  map.fitBounds(bounds, { padding: 60 });

  return {
    distance: (route.distance / 1609.34).toFixed(1) + ' mi',
    duration: Math.ceil(route.duration / 60) + ' min',
  };
}

/**
 * Reverse geocode lat/lng to a human-readable address using Mapbox.
 * Returns a short place name like "350 5th Ave, New York".
 */
export async function reverseGeocode(lat, lng) {
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=address,poi,neighborhood&limit=1`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const feature = data.features?.[0];
    return feature?.place_name || null;
  } catch {
    return null;
  }
}

/**
 * Forward geocode an address string to { lat, lng } using Mapbox.
 * Biased toward NYC. Returns null if no match found.
 */
export async function forwardGeocode(address) {
  const encoded = encodeURIComponent(address);
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encoded}.json?access_token=${MAPBOX_TOKEN}&proximity=-73.98,40.75&bbox=-74.26,40.49,-73.70,40.92&limit=1`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const feature = data.features?.[0];
    if (!feature) return null;
    const [lng, lat] = feature.center;
    return { lat, lng, placeName: feature.place_name };
  } catch {
    return null;
  }
}
