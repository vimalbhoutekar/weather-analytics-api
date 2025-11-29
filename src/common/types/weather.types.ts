/**
 * Weather Types & Interfaces
 * External API responses and internal data structures
 */

// ============================================================================
// External API Response Types (OpenWeatherMap)
// ============================================================================

export interface OpenWeatherMapResponse {
  coord: {
    lon: number;
    lat: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

export interface OpenWeatherForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    clouds: {
      all: number;
    };
    wind: {
      speed: number;
      deg: number;
    };
    dt_txt: string;
  }>;
  city: {
    id: number;
    name: string;
    coord: {
      lat: number;
      lon: number;
    };
    country: string;
    timezone: number;
  };
}

// ============================================================================
// Internal Service Types
// ============================================================================

export interface WeatherDataResult {
  cityName: string;
  country: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  weatherMain: string;
  weatherDesc: string;
  windSpeed: number;
  success: boolean;
  error?: string;
  fetchedAt: Date;
}

export interface ForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  description: string;
}

export interface CityWeatherAnalytics {
  city: string;
  current: CurrentWeather;
  forecast: {
    next5Days: ForecastDay[];
  };
  warnings: WeatherWarning[];
  analyzedAt: Date;
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  windSpeed: number;
}

export interface WeatherWarning {
  type: WarningType;
  message: string;
  severity: WarningSeverity;
}

export enum WarningType {
  HIGH_TEMPERATURE = 'HIGH_TEMPERATURE',
  LOW_TEMPERATURE = 'LOW_TEMPERATURE',
  HIGH_HUMIDITY = 'HIGH_HUMIDITY',
  STRONG_WIND = 'STRONG_WIND',
}

export enum WarningSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// ============================================================================
// Analytics Types
// ============================================================================

export interface TemperatureStats {
  city: string;
  temp: number;
}

export interface CitiesAnalytics {
  averageTemperature: number;
  highestTemperature: TemperatureStats;
  lowestTemperature: TemperatureStats;
  hotCities: string[];
  threshold: number;
  totalCities: number;
  successfulFetches: number;
  failedFetches: number;
  analyzedAt: Date;
  errors: CityAnalyticsError[]; // Required, not optional
}

export interface CityAnalyticsError {
  city: string;
  error: string;
  timestamp: Date;
}

// ============================================================================
// Cache Types
// ============================================================================

export interface CachedWeatherData {
  data: WeatherDataResult;
  cachedAt: Date;
  expiresAt: Date;
}

export interface CachedForecastData {
  data: ForecastDay[];
  cachedAt: Date;
  expiresAt: Date;
}