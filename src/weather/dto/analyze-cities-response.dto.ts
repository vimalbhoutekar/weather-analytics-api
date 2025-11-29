import { ApiProperty } from '@nestjs/swagger';
import { WeatherErrorDto } from './weather-error.dto';

class TemperatureStatsDto {
  @ApiProperty({ example: 'Delhi' })
  city: string;

  @ApiProperty({ example: 35.5 })
  temp: number;
}

export class AnalyzeCitiesResponseDto {
  @ApiProperty({ example: 28.5, description: 'Average temperature across all cities' })
  averageTemperature: number;

  @ApiProperty({ type: TemperatureStatsDto })
  highestTemperature: TemperatureStatsDto;

  @ApiProperty({ type: TemperatureStatsDto })
  lowestTemperature: TemperatureStatsDto;

  @ApiProperty({ example: ['Delhi', 'Chennai'], type: [String] })
  hotCities: string[];

  @ApiProperty({ example: 30 })
  threshold: number;

  @ApiProperty({ example: 5 })
  totalCities: number;

  @ApiProperty({ example: 5 })
  successfulFetches: number;

  @ApiProperty({ example: 0 })
  failedFetches: number;

  @ApiProperty({ type: [WeatherErrorDto] })
  errors: WeatherErrorDto[];

  @ApiProperty()
  analyzedAt: Date;
}