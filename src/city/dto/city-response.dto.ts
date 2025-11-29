import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CityResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Mumbai' })
  name: string;

  @ApiProperty({ example: 'India' })
  country: string;

  @ApiPropertyOptional({ example: 19.076 })
  latitude?: number | null;  

  @ApiPropertyOptional({ example: 72.8777 })
  longitude?: number | null; 

  @ApiPropertyOptional({ example: 'Asia/Kolkata' })
  timezone?: string | null; 
  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}