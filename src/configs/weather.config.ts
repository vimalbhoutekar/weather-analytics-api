import { registerAs } from '@nestjs/config';

export const weatherConfigFactory = registerAs('weather', () => ({
  apiKey: process.env.OPENWEATHER_API_KEY,
  apiBaseUrl: process.env.OPENWEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  cacheEnabled: process.env.WEATHER_CACHE_ENABLED === 'true',
  cacheTtl: parseInt(process.env.WEATHER_CACHE_TTL || '300', 10),
  hotCityThreshold: parseFloat(process.env.HOT_CITY_THRESHOLD || '30'),
  warningThreshold: parseFloat(process.env.WARNING_THRESHOLD || '35'),
  unit: process.env.WEATHER_UNIT || 'metric',
  requestTimeout: parseInt(process.env.WEATHER_REQUEST_TIMEOUT || '5000', 10),
}));