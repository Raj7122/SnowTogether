/**
 * Format a distance in miles to a human-readable string.
 */
export function formatDistance(miles) {
  if (miles < 0.1) return 'Nearby';
  if (miles < 1) return `${(miles * 5280).toFixed(0)} ft`;
  return `${miles.toFixed(1)} mi`;
}

/**
 * Format a timestamp to a short time string.
 */
export function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Format snowfall in inches.
 */
export function formatSnowfall(inches) {
  return `${inches.toFixed(1)}"`;
}

/**
 * Format temperature in Fahrenheit.
 */
export function formatTemp(tempF) {
  return `${Math.round(tempF)}°F`;
}
