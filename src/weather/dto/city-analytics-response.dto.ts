import { ApiProperty } from '@nestjs/swagger';

class CurrentWeatherDto {
  @ApiProperty({ example: 28.5 })
  temperature: number;

  @ApiProperty({ example: 30.2 })
  feelsLike: number;

  @ApiProperty({ example: 65 })
  humidity: number;

  @ApiProperty({ example: 1013 })
  pressure: number;

  @ApiProperty({ example: 'Clear sky' })
  description: string;

  @ApiProperty({ example: 3.5 })
  windSpeed: number;
}

class ForecastDayDto {
  @ApiProperty({ example: '2025-11-30' })
  date: string;

  @ApiProperty({ example: 25.5 })
  tempMin: number;

  @ApiProperty({ example: 32.0 })
  tempMax: number;

  @ApiProperty({ example: 'Partly cloudy' })
  description: string;
}

class WeatherWarningDto {
  @ApiProperty({ example: 'HIGH_TEMPERATURE' })
  type: string;

  @ApiProperty({ example: 'Temperature exceeds 35°C' })
  message: string;

  @ApiProperty({ example: 'HIGH' })
  severity: string;
}

export class CityAnalyticsResponseDto {
  @ApiProperty({ example: 'Mumbai' })
  city: string;

  @ApiProperty({ type: CurrentWeatherDto })
  current: CurrentWeatherDto;

  @ApiProperty({
    type: 'object',
    properties: {
      next5Days: {
        type: 'array',
        items: { type: 'object' },
      },
    },
  })
  forecast: {
    next5Days: ForecastDayDto[];
  };

  @ApiProperty({ type: [WeatherWarningDto] })
  warnings: WeatherWarningDto[];

  @ApiProperty()
  analyzedAt: Date;
}