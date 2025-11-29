import { ApiProperty } from '@nestjs/swagger';

export class WeatherErrorDto {
  @ApiProperty({ example: 'Mumbai' })
  city: string;

  @ApiProperty({ example: 'Failed to fetch weather data' })
  error: string;

  @ApiProperty()
  timestamp: Date;
}