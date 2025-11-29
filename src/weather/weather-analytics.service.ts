import { Injectable, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import { weatherConfigFactory } from '../configs/weather.config';
import {
  WeatherDataResult,
  ForecastDay,
  CityWeatherAnalytics,
  CitiesAnalytics,
  WeatherWarning,
  WarningType,
  WarningSeverity,
  TemperatureStats,
  CityAnalyticsError,
} from '../common/types/weather.types';
import { WEATHER_CONSTANTS } from './weather.constants';

@Injectable()
export class WeatherAnalyticsService {
  private readonly logger = new Logger(WeatherAnalyticsService.name);

  constructor(
    @Inject(weatherConfigFactory.KEY)
    private readonly config: ConfigType<typeof weatherConfigFactory>,
  ) {}

  analyzeCityWeather(
    weatherData: WeatherDataResult,
    forecast: ForecastDay[],
  ): CityWeatherAnalytics {
    const warnings = this.generateWeatherWarnings(weatherData);

    return {
      city: weatherData.cityName,
      current: {
        temperature: weatherData.temperature,
        feelsLike: weatherData.feelsLike,
        humidity: weatherData.humidity,
        pressure: weatherData.pressure,
        description: weatherData.weatherDesc,
        windSpeed: weatherData.windSpeed,
      },
      forecast: {
        next5Days: forecast,
      },
      warnings,
      analyzedAt: new Date(),
    };
  }

  analyzeCitiesWeather(
    weatherResults: WeatherDataResult[],
    threshold?: number,
  ): CitiesAnalytics & { errors: CityAnalyticsError[] } {
    const successfulResults = weatherResults.filter((r) => r.success);
    const failedResults = weatherResults.filter((r) => !r.success);

    const temperatures = successfulResults.map((r) => r.temperature);
    const avgTemp = temperatures.length > 0 
      ? temperatures.reduce((sum, temp) => sum + temp, 0) / temperatures.length 
      : 0;

    const hotThreshold = threshold || this.config.hotCityThreshold;
    const hotCities = successfulResults
      .filter((r) => r.temperature > hotThreshold)
      .map((r) => r.cityName);

    const highest = this.findHighestTemperature(successfulResults);
    const lowest = this.findLowestTemperature(successfulResults);

    const errors: CityAnalyticsError[] = failedResults.map((r) => ({
      city: r.cityName,
      error: r.error || 'Unknown error',
      timestamp: r.fetchedAt,
    }));

    return {
      averageTemperature: Number(avgTemp.toFixed(2)),
      highestTemperature: highest,
      lowestTemperature: lowest,
      hotCities,
      threshold: hotThreshold,
      totalCities: weatherResults.length,
      successfulFetches: successfulResults.length,
      failedFetches: failedResults.length,
      analyzedAt: new Date(),
      errors,
    };
  }

  private generateWeatherWarnings(data: WeatherDataResult): WeatherWarning[] {
    const warnings: WeatherWarning[] = [];

    if (data.temperature > WEATHER_CONSTANTS.WARNING_THRESHOLDS.HIGH_TEMP) {
      warnings.push({
        type: WarningType.HIGH_TEMPERATURE,
        message: `High temperature alert: ${data.temperature}°C (Threshold: ${WEATHER_CONSTANTS.WARNING_THRESHOLDS.HIGH_TEMP}°C)`,
        severity: this.getTemperatureSeverity(data.temperature),
      });
    }

    if (data.temperature < WEATHER_CONSTANTS.WARNING_THRESHOLDS.LOW_TEMP) {
      warnings.push({
        type: WarningType.LOW_TEMPERATURE,
        message: `Low temperature alert: ${data.temperature}°C (Threshold: ${WEATHER_CONSTANTS.WARNING_THRESHOLDS.LOW_TEMP}°C)`,
        severity: this.getTemperatureSeverity(data.temperature, true),
      });
    }

    if (data.humidity > WEATHER_CONSTANTS.WARNING_THRESHOLDS.HIGH_HUMIDITY) {
      warnings.push({
        type: WarningType.HIGH_HUMIDITY,
        message: `High humidity alert: ${data.humidity}% (Threshold: ${WEATHER_CONSTANTS.WARNING_THRESHOLDS.HIGH_HUMIDITY}%)`,
        severity: this.getHumiditySeverity(data.humidity),
      });
    }

    if (data.windSpeed > WEATHER_CONSTANTS.WARNING_THRESHOLDS.STRONG_WIND) {
      warnings.push({
        type: WarningType.STRONG_WIND,
        message: `Strong wind alert: ${data.windSpeed} m/s (Threshold: ${WEATHER_CONSTANTS.WARNING_THRESHOLDS.STRONG_WIND} m/s)`,
        severity: this.getWindSeverity(data.windSpeed),
      });
    }

    return warnings;
  }

  private getTemperatureSeverity(temp: number, isLow = false): WarningSeverity {
    if (isLow) {
      if (temp < -10) return WarningSeverity.CRITICAL;
      if (temp < 0) return WarningSeverity.HIGH;
      if (temp < 5) return WarningSeverity.MEDIUM;
      return WarningSeverity.LOW;
    } else {
      if (temp > 45) return WarningSeverity.CRITICAL;
      if (temp > 40) return WarningSeverity.HIGH;
      if (temp > 35) return WarningSeverity.MEDIUM;
      return WarningSeverity.LOW;
    }
  }

  private getHumiditySeverity(humidity: number): WarningSeverity {
    if (humidity > 95) return WarningSeverity.CRITICAL;
    if (humidity > 90) return WarningSeverity.HIGH;
    if (humidity > 85) return WarningSeverity.MEDIUM;
    return WarningSeverity.LOW;
  }

  private getWindSeverity(windSpeed: number): WarningSeverity {
    if (windSpeed > 25) return WarningSeverity.CRITICAL;
    if (windSpeed > 20) return WarningSeverity.HIGH;
    if (windSpeed > 15) return WarningSeverity.MEDIUM;
    return WarningSeverity.LOW;
  }

  private findHighestTemperature(results: WeatherDataResult[]): TemperatureStats {
    if (results.length === 0) {
      return { city: 'N/A', temp: 0 };
    }

    const highest = results.reduce((max, current) => 
      current.temperature > max.temperature ? current : max
    );

    return {
      city: highest.cityName,
      temp: Number(highest.temperature.toFixed(2)),
    };
  }

  private findLowestTemperature(results: WeatherDataResult[]): TemperatureStats {
    if (results.length === 0) {
      return { city: 'N/A', temp: 0 };
    }

    const lowest = results.reduce((min, current) => 
      current.temperature < min.temperature ? current : min
    );

    return {
      city: lowest.cityName,
      temp: Number(lowest.temperature.toFixed(2)),
    };
  }

  calculateTemperatureTrend(forecast: ForecastDay[]): 'rising' | 'falling' | 'stable' {
    if (forecast.length < 2) return 'stable';

    const temps = forecast.map((f) => (f.tempMax + f.tempMin) / 2);
    let rising = 0;
    let falling = 0;

    for (let i = 1; i < temps.length; i++) {
      if (temps[i] > temps[i - 1]) rising++;
      if (temps[i] < temps[i - 1]) falling++;
    }

    if (rising > falling) return 'rising';
    if (falling > rising) return 'falling';
    return 'stable';
  }

  getWeatherCategory(description: string): string {
    const desc = description.toLowerCase();
    
    if (desc.includes('rain') || desc.includes('drizzle')) return 'Rainy';
    if (desc.includes('cloud')) return 'Cloudy';
    if (desc.includes('clear') || desc.includes('sun')) return 'Clear';
    if (desc.includes('snow')) return 'Snowy';
    if (desc.includes('thunder') || desc.includes('storm')) return 'Stormy';
    if (desc.includes('fog') || desc.includes('mist')) return 'Foggy';
    
    return 'Other';
  }
}