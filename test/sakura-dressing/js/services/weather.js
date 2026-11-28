// Météo via Open-Meteo (gratuit, sans clé API). Aucune donnée simulée :
// en cas d'échec (hors ligne…), on affiche l'erreur et la dernière prévision en cache.

const FORECAST = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE = 'https://geocoding-api.open-meteo.com/v1/search';

export const WMO = {
  0: ['Ciel dégagé', '☀️'], 1: ['Plutôt dégagé', '🌤️'], 2: ['Partiellement nuageux', '⛅'], 3: ['Couvert', '☁️'],
  45: ['Brouillard', '🌫️'], 48: ['Brouillard givrant', '🌫️'],
  51: ['Bruine légère', '🌦️'], 53: ['Bruine', '🌦️'], 55: ['Bruine forte', '🌧️'],
  56: ['Bruine verglaçante', '🌧️'], 57: ['Bruine verglaçante', '🌧️'],
  61: ['Pluie faible', '🌦️'], 63: ['Pluie', '🌧️'], 65: ['Pluie forte', '🌧️'],
  66: ['Pluie verglaçante', '🌧️'], 67: ['Pluie verglaçante', '🌧️'],
  71: ['Neige faible', '🌨️'], 73: ['Neige', '🌨️'], 75: ['Neige forte', '❄️'], 77: ['Grains de neige', '🌨️'],
  80: ['Averses', '🌦️'], 81: ['Averses', '🌧️'], 82: ['Fortes averses', '⛈️'],
  85: ['Averses de neige', '🌨️'], 86: ['Averses de neige', '🌨️'],
  95: ['Orage', '⛈️'], 96: ['Orage et grêle', '⛈️'], 99: ['Orage et grêle', '⛈️'],
};

export async function searchCity(name) {
  const url = `${GEOCODE}?name=${encodeURIComponent(name)}&count=6&language=fr&format=json`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Recherche impossible (${r.status})`);
  const j = await r.json();
  return (j.results || []).map((c) => ({
    name: c.name, admin: c.admin1 || '', country: c.country || '',
    latitude: c.latitude, longitude: c.longitude, timezone: c.timezone,
  }));
}

/** Prévision du jour et du lendemain. */
export async function fetchForecast({ latitude, longitude }) {
  const params = new URLSearchParams({
    latitude, longitude, timezone: 'auto', forecast_days: '2',
    daily: 'weather_code,temperature_2m_min,temperature_2m_max,apparent_temperature_min,apparent_temperature_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
    current: 'temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m',
  });
  const r = await fetch(`${FORECAST}?${params}`);
  if (!r.ok) throw new Error(`Service météo indisponible (${r.status})`);
  return parseForecast(await r.json());
}

export function parseForecast(j) {
  const d = j.daily;
  const day = (i) => ({
    date: d.time[i], code: d.weather_code[i],
    min: d.temperature_2m_min[i], max: d.temperature_2m_max[i],
    feelsMin: d.apparent_temperature_min[i], feelsMax: d.apparent_temperature_max[i],
    rainProb: d.precipitation_probability_max?.[i] ?? null, rain: d.precipitation_sum?.[i] ?? null,
    wind: d.wind_speed_10m_max?.[i] ?? null,
  });
  return {
    fetchedAt: new Date().toISOString(),
    current: j.current ? {
      temp: j.current.temperature_2m, feels: j.current.apparent_temperature,
      code: j.current.weather_code, humidity: j.current.relative_humidity_2m, wind: j.current.wind_speed_10m,
    } : null,
    today: day(0),
    tomorrow: d.time.length > 1 ? day(1) : null,
  };
}
