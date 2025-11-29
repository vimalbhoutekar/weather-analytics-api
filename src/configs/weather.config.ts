import { registerAs } from '@nestjs/config';

export default registerAs('weather', () => ({
  apiKey: process.env.OPENWEATHER_API_KEY,
  apiBaseUrl: process.env.OPENWEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  cacheEnabled: process.env.WEATHER_CACHE_ENABLED === 'true',
  cacheTtl: parseInt(process.env.WEATHER_CACHE_TTL || '300', 10), // 5 minutes default
  hotCityThreshold: parseFloat(process.env.HOT_CITY_THRESHOLD || '30'), // 30°C default
  warningThreshold: parseFloat(process.env.WARNING_THRESHOLD || '35'), // 35°C default for warnings
  unit: process.env.WEATHER_UNIT || 'metric', // metric = Celsius, imperial = Fahrenheit
  requestTimeout: parseInt(process.env.WEATHER_REQUEST_TIMEOUT || '5000', 10), // 5 seconds
}));