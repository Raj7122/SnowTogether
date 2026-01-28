import { OPEN_METEO_BASE, SNOW_CRITICAL_INCHES, TEMP_CRITICAL_F } from '../utils/constants';

/**
 * Fetch weather data from Open-Meteo for a given location.
 * Returns { temperature, snowfall, priority }.
 */
export async function fetchWeather(lat, lng) {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lng.toFixed(4),
    current_weather: 'true',
    hourly: 'snowfall',
    temperature_unit: 'fahrenheit',
    timezone: 'America/New_York',
    forecast_days: '1',
  });

  const res = await fetch(`${OPEN_METEO_BASE}?${params}`);
  if (!res.ok) throw new Error(`Weather fetch failed: ${res.status}`);

  const data = await res.json();

  const tempF = data.current_weather?.temperature ?? 32;
  // Snowfall is in cm in Open-Meteo; convert to inches
  const hourlySnow = data.hourly?.snowfall ?? [];
  const totalSnowCm = hourlySnow.reduce((sum, v) => sum + (v || 0), 0);
  const snowfallInches = totalSnowCm / 2.54;

  const priority = calculatePriority(snowfallInches, tempF);

  return {
    temperature: tempF,
    snowfall: snowfallInches,
    priority,
  };
}

/**
 * Calculate priority based on snowfall and temperature.
 * >4 inches snowfall OR <0°F → Critical, else Standard.
 */
export function calculatePriority(snowfallInches, tempF) {
  if (snowfallInches > SNOW_CRITICAL_INCHES || tempF < TEMP_CRITICAL_F) {
    return 'Critical';
  }
  return 'Standard';
}
