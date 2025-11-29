import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { WeatherApiService } from './weather-api.service';
import { WeatherCacheService } from './weather-cache.service';
import { WeatherAnalyticsService } from './weather-analytics.service';
import {
  CityWeatherAnalytics,
  CitiesAnalytics,
  WeatherDataResult,
  ForecastDay,
} from '../common/types/weather.types';
import { CityService } from '../city';
import { PrismaService } from '../prisma';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(
    private readonly weatherApiService: WeatherApiService,
    private readonly weatherCacheService: WeatherCacheService,
    private readonly weatherAnalyticsService: WeatherAnalyticsService,
    private readonly cityService: CityService,
    private readonly prisma: PrismaService,
  ) {}

  // Get complete weather analytics for a single city

  async getCityAnalytics(cityName: string): Promise<CityWeatherAnalytics> {
    try {
      // Try to get from cache first
      let weatherData =
        await this.weatherCacheService.getCachedWeather(cityName);

      // If not in cache, fetch from API
      if (!weatherData) {
        weatherData =
          await this.weatherApiService.fetchCurrentWeather(cityName);

        if (!weatherData.success) {
          throw new HttpException(
            weatherData.error || 'Failed to fetch weather data',
            HttpStatus.BAD_REQUEST,
          );
        }

        // Cache the result
        await this.weatherCacheService.cacheWeather(cityName, weatherData);

        // Auto-save city and weather data to database
        await this.saveCityAndWeatherData(weatherData);
      }

      // Get forecast (try cache first)
      let forecast = await this.weatherCacheService.getCachedForecast(cityName);

      if (!forecast) {
        forecast = await this.weatherApiService.fetchForecast(cityName);
        await this.weatherCacheService.cacheForecast(cityName, forecast);

        // Save forecast to database
        await this.saveForecastData(cityName, forecast);
      }

      // Analyze and return
      return this.weatherAnalyticsService.analyzeCityWeather(
        weatherData,
        forecast,
      );
    } catch (error) {
      this.logger.error(
        `Failed to get analytics for ${cityName}: ${error.message}`,
      );
      throw error;
    }
  }

  // Analyze weather across multiple cities

  async analyzeCities(
    cityNames: string[],
    hotCityThreshold?: number,
  ): Promise<CitiesAnalytics> {
    this.logger.log(`Analyzing weather for ${cityNames.length} cities`);

    try {
      // Fetch weather data for all cities in parallel
      const weatherPromises = cityNames.map((city) =>
        this.fetchCityWeatherWithCache(city),
      );
      const weatherResults = await Promise.all(weatherPromises);

      // Analyze the results
      const analytics = this.weatherAnalyticsService.analyzeCitiesWeather(
        weatherResults,
        hotCityThreshold,
      );

      this.logger.log(
        `Analysis complete: ${analytics.successfulFetches}/${analytics.totalCities} successful`,
      );

      return analytics;
    } catch (error) {
      this.logger.error(`Failed to analyze cities: ${error.message}`);
      throw new HttpException(
        'Failed to analyze cities',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Fetch weather data for a city (with caching)

  private async fetchCityWeatherWithCache(
    cityName: string,
  ): Promise<WeatherDataResult> {
    try {
      // Try cache first
      let weatherData =
        await this.weatherCacheService.getCachedWeather(cityName);

      if (!weatherData) {
        // Fetch from API
        weatherData =
          await this.weatherApiService.fetchCurrentWeather(cityName);

        // Cache and save if successful
        if (weatherData.success) {
          await this.weatherCacheService.cacheWeather(cityName, weatherData);
          await this.saveCityAndWeatherData(weatherData);
        }
      }

      return weatherData;
    } catch (error) {
      this.logger.error(
        `Error fetching weather for ${cityName}: ${error.message}`,
      );
      return {
        cityName,
        country: '',
        temperature: 0,
        feelsLike: 0,
        tempMin: 0,
        tempMax: 0,
        humidity: 0,
        pressure: 0,
        weatherMain: '',
        weatherDesc: '',
        windSpeed: 0,
        success: false,
        error: error.message,
        fetchedAt: new Date(),
      };
    }
  }

  // Clear all weather cache

  async clearCache(): Promise<{ message: string }> {
    await this.weatherCacheService.clearAllCache();
    return { message: 'Weather cache cleared successfully' };
  }

  // Save city and weather data to database (Auto-save pattern)

  private async saveCityAndWeatherData(
    weatherData: WeatherDataResult,
  ): Promise<void> {
    try {
      // Auto-create or find city
      const city = await this.cityService.findOrCreateCity(
        weatherData.cityName,
        weatherData.country,
        weatherData.latitude,
        weatherData.longitude,
        weatherData.timezone,
      );

      // Save weather data
      await this.prisma.weatherData.create({
        data: {
          cityId: city.id,
          temperature: weatherData.temperature,
          feelsLike: weatherData.feelsLike,
          tempMin: weatherData.tempMin,
          tempMax: weatherData.tempMax,
          humidity: weatherData.humidity,
          pressure: weatherData.pressure,
          weatherMain: weatherData.weatherMain,
          weatherDesc: weatherData.weatherDesc,
          windSpeed: weatherData.windSpeed,
          unit: 'Celsius',
          fetchedAt: weatherData.fetchedAt,
        },
      });

      this.logger.debug(`Saved weather data for: ${weatherData.cityName}`);
    } catch (error) {
      // Don't throw error, just log it (non-critical operation)
      this.logger.error(`Failed to save weather data: ${error.message}`);
    }
  }

  // Save forecast data to database

  private async saveForecastData(
    cityName: string,
    forecast: ForecastDay[],
  ): Promise<void> {
    try {
      // Delete old forecasts for this city (to avoid duplicates)
      await this.prisma.weatherForecast.deleteMany({
        where: { cityName },
      });

      // Save new forecast data
      const forecastData = forecast.map((day) => ({
        cityName,
        date: new Date(day.date + 'T00:00:00.000Z'), // Ensure proper UTC date
        tempMin: day.tempMin,
        tempMax: day.tempMax,
        description: day.description,
      }));

      await this.prisma.weatherForecast.createMany({
        data: forecastData,
        skipDuplicates: true, // Safety net for unique constraint
      });

      this.logger.debug(
        `Saved ${forecastData.length} forecast days for: ${cityName}`,
      );
    } catch (error) {
      // Don't throw error, just log it (non-critical operation)
      this.logger.error(
        `Failed to save forecast for ${cityName}: ${error.message}`,
      );
    }
  }
}
