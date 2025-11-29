import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { WeatherApiService } from './weather-api.service';
import { WeatherAnalyticsService } from './weather-analytics.service';
import { WeatherCacheService } from './weather-cache.service';
import { RedisModule } from 'src/redis';
import { PrismaModule } from 'src/prisma';
import { CityModule } from 'src/city';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    RedisModule,
    PrismaModule,
    CityModule,
  ],
  controllers: [WeatherController],
  providers: [
    WeatherService,
    WeatherApiService,
    WeatherAnalyticsService,
    WeatherCacheService,
  ],
  exports: [
    WeatherService,
    WeatherApiService,
    WeatherAnalyticsService,
    WeatherCacheService,
  ],
})
export class WeatherModule {}