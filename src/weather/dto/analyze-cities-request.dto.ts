import { IsArray, IsString, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class AnalyzeCitiesRequestDto {
  @ApiProperty({
    example: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'],
    description: 'List of city names to analyze',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  cities: string[];

  @ApiPropertyOptional({
    example: 30,
    description: 'Temperature threshold for hot cities (in Celsius)',
    default: 30,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  hotCityThreshold?: number;
}