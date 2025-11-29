import { Injectable, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import { RedisService } from '../redis';
import { weatherConfigFactory } from '../configs/weather.config';
import { 
  WeatherDataResult, 
  ForecastDay,
  CachedWeatherData,
  CachedForecastData 
} from '../common/types/weather.types';
import { WEATHER_CONSTANTS } from './weather.constants';

@Injectable()
export class WeatherCacheService {
  private readonly logger = new Logger(WeatherCacheService.name);

  constructor(
    @Inject(weatherConfigFactory.KEY)
    private readonly config: ConfigType<typeof weatherConfigFactory>,
    private readonly redisService: RedisService,
  ) {}

  async getCachedWeather(cityName: string): Promise<WeatherDataResult | null> {
    if (!this.config.cacheEnabled) return null;

    try {
      const key = this.getWeatherCacheKey(cityName);
      const cached = await this.redisService.get<CachedWeatherData>(key);

      if (!cached) {
        this.logger.debug(`Cache miss for: ${cityName}`);
        return null;
      }

      if (new Date() > new Date(cached.expiresAt)) {
        this.logger.debug(`Cache expired for: ${cityName}`);
        await this.redisService.del(key);
        return null;
      }

      this.logger.debug(`Cache hit for: ${cityName}`);
      return cached.data;
    } catch (error) {
      this.logger.error(`Cache get error for ${cityName}: ${error.message}`);
      return null;
    }
  }

  async cacheWeather(cityName: string, data: WeatherDataResult): Promise<void> {
    if (!this.config.cacheEnabled || !data.success) return;

    try {
      const key = this.getWeatherCacheKey(cityName);
      const cachedData: CachedWeatherData = {
        data,
        cachedAt: new Date(),
        expiresAt: new Date(Date.now() + this.config.cacheTtl * 1000),
      };

      await this.redisService.set(key, cachedData, this.config.cacheTtl);
      this.logger.debug(`Cached weather for: ${cityName}`);
    } catch (error) {
      this.logger.error(`Cache set error for ${cityName}: ${error.message}`);
    }
  }

  async getCachedForecast(cityName: string): Promise<ForecastDay[] | null> {
    if (!this.config.cacheEnabled) return null;

    try {
      const key = this.getForecastCacheKey(cityName);
      const cached = await this.redisService.get<CachedForecastData>(key);

      if (!cached) {
        this.logger.debug(`Forecast cache miss for: ${cityName}`);
        return null;
      }

      if (new Date() > new Date(cached.expiresAt)) {
        this.logger.debug(`Forecast cache expired for: ${cityName}`);
        await this.redisService.del(key);
        return null;
      }

      this.logger.debug(`Forecast cache hit for: ${cityName}`);
      return cached.data;
    } catch (error) {
      this.logger.error(`Forecast cache get error for ${cityName}: ${error.message}`);
      return null;
    }
  }

  async cacheForecast(cityName: string, data: ForecastDay[]): Promise<void> {
    if (!this.config.cacheEnabled) return;

    try {
      const key = this.getForecastCacheKey(cityName);
      const cachedData: CachedForecastData = {
        data,
        cachedAt: new Date(),
        expiresAt: new Date(Date.now() + this.config.cacheTtl * 1000),
      };

      await this.redisService.set(key, cachedData, this.config.cacheTtl);
      this.logger.debug(`Cached forecast for: ${cityName}`);
    } catch (error) {
      this.logger.error(`Forecast cache set error for ${cityName}: ${error.message}`);
    }
  }

  async clearAllCache(): Promise<void> {
    try {
      const weatherKeys = await this.redisService.keys(`${WEATHER_CONSTANTS.CACHE_PREFIX}*`);
      const forecastKeys = await this.redisService.keys(`${WEATHER_CONSTANTS.FORECAST_CACHE_PREFIX}*`);
      
      const allKeys = [...weatherKeys, ...forecastKeys];
      
      if (allKeys.length > 0) {
        await Promise.all(allKeys.map(key => this.redisService.del(key)));
        this.logger.log(`Cleared ${allKeys.length} cache entries`);
      }
    } catch (error) {
      this.logger.error(`Failed to clear cache: ${error.message}`);
    }
  }

  async clearCityCache(cityName: string): Promise<void> {
    try {
      await this.redisService.del(this.getWeatherCacheKey(cityName));
      await this.redisService.del(this.getForecastCacheKey(cityName));
      this.logger.log(`Cleared cache for: ${cityName}`);
    } catch (error) {
      this.logger.error(`Failed to clear cache for ${cityName}: ${error.message}`);
    }
  }

  private getWeatherCacheKey(cityName: string): string {
    return `${WEATHER_CONSTANTS.CACHE_PREFIX}${cityName.toLowerCase()}`;
  }

  private getForecastCacheKey(cityName: string): string {
    return `${WEATHER_CONSTANTS.FORECAST_CACHE_PREFIX}${cityName.toLowerCase()}`;
  }
}