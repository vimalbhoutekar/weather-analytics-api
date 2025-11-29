import { Injectable, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { weatherConfigFactory } from '../configs/weather.config';
import { 
  OpenWeatherMapResponse, 
  OpenWeatherForecastResponse,
  WeatherDataResult,
  ForecastDay 
} from '../common/types/weather.types';
import { WEATHER_CONSTANTS } from './weather.constants';

@Injectable()
export class WeatherApiService {
  private readonly logger = new Logger(WeatherApiService.name);

  constructor(
    @Inject(weatherConfigFactory.KEY)
    private readonly config: ConfigType<typeof weatherConfigFactory>,
    private readonly httpService: HttpService,
  ) {
    if (!this.config.apiKey) {
      this.logger.error('OpenWeatherMap API key is not configured!');
    }
  }

  async fetchCurrentWeather(cityName: string): Promise<WeatherDataResult> {
    try {
      const url = `${this.config.apiBaseUrl}${WEATHER_CONSTANTS.OPENWEATHER_ENDPOINTS.CURRENT}`;
      const params = {
        q: cityName,
        appid: this.config.apiKey,
        units: this.config.unit,
      };

      this.logger.debug(`Fetching weather for: ${cityName}`);

      const response = await firstValueFrom(
        this.httpService.get<OpenWeatherMapResponse>(url, {
          params,
          timeout: this.config.requestTimeout,
        }),
      );

      const data = response.data;

      return {
        cityName: data.name,
        country: data.sys.country,
        latitude: data.coord.lat,
        longitude: data.coord.lon,
        timezone: this.getTimezoneFromOffset(data.timezone),
        temperature: data.main.temp,
        feelsLike: data.main.feels_like,
        tempMin: data.main.temp_min,
        tempMax: data.main.temp_max,
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        weatherMain: data.weather[0].main,
        weatherDesc: data.weather[0].description,
        windSpeed: data.wind.speed,
        success: true,
        fetchedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Failed to fetch weather for ${cityName}: ${error.message}`);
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
        error: error.response?.data?.message || error.message,
        fetchedAt: new Date(),
      };
    }
  }

  async fetchForecast(cityName: string): Promise<ForecastDay[]> {
    try {
      const url = `${this.config.apiBaseUrl}${WEATHER_CONSTANTS.OPENWEATHER_ENDPOINTS.FORECAST}`;
      const params = {
        q: cityName,
        appid: this.config.apiKey,
        units: this.config.unit,
      };

      this.logger.debug(`Fetching forecast for: ${cityName}`);

      const response = await firstValueFrom(
        this.httpService.get<OpenWeatherForecastResponse>(url, {
          params,
          timeout: this.config.requestTimeout,
        }),
      );

      return this.processForecastData(response.data);
    } catch (error) {
      this.logger.error(`Failed to fetch forecast for ${cityName}: ${error.message}`);
      throw new Error(`Failed to fetch forecast: ${error.message}`);
    }
  }

  private processForecastData(data: OpenWeatherForecastResponse): ForecastDay[] {
    const dailyData = new Map<string, { temps: number[]; descriptions: string[] }>();

    data.list.forEach((item) => {
      const date = item.dt_txt.split(' ')[0];
      
      if (!dailyData.has(date)) {
        dailyData.set(date, { temps: [], descriptions: [] });
      }

      const day = dailyData.get(date)!;
      day.temps.push(item.main.temp_min, item.main.temp_max);
      day.descriptions.push(item.weather[0].description);
    });

    const forecasts: ForecastDay[] = [];
    let count = 0;

    for (const [date, values] of dailyData.entries()) {
      if (count >= 5) break;

      forecasts.push({
        date,
        tempMin: Math.min(...values.temps),
        tempMax: Math.max(...values.temps),
        description: this.getMostFrequentDescription(values.descriptions),
      });

      count++;
    }

    return forecasts;
  }

  private getMostFrequentDescription(descriptions: string[]): string {
    const frequency = new Map<string, number>();
    
    descriptions.forEach((desc) => {
      frequency.set(desc, (frequency.get(desc) || 0) + 1);
    });

    let maxFreq = 0;
    let mostFrequent = descriptions[0];

    frequency.forEach((freq, desc) => {
      if (freq > maxFreq) {
        maxFreq = freq;
        mostFrequent = desc;
      }
    });

    return mostFrequent;
  }

  private getTimezoneFromOffset(offset: number): string {
    const hours = offset / 3600;
    const sign = hours >= 0 ? '+' : '-';
    const absHours = Math.abs(hours);
    return `UTC${sign}${absHours}`;
  }
}