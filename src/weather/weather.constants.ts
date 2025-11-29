export const WEATHER_CONSTANTS = {
  CACHE_PREFIX: 'weather:',
  FORECAST_CACHE_PREFIX: 'forecast:',
  DEFAULT_CACHE_TTL: 300, // 5 minutes in seconds
  DEFAULT_HOT_THRESHOLD: 30, // Celsius
  WARNING_THRESHOLDS: {
    HIGH_TEMP: 35,
    LOW_TEMP: 5,
    HIGH_HUMIDITY: 80,
    STRONG_WIND: 15,
  },
  OPENWEATHER_ENDPOINTS: {
    CURRENT: '/weather',
    FORECAST: '/forecast',
  },
} as const;