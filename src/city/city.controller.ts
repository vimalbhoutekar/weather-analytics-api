import {
  Controller,
  Get,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { CityService } from './city.service';
import { CityResponseDto } from './dto';

@ApiTags('Cities')
@Controller('cities')
export class CityController {
  constructor(private readonly cityService: CityService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Get all cities',
    description: 'Retrieve a list of all tracked cities in the system',
  })
  @ApiResponse({
    status: 200,
    description: 'List of cities retrieved successfully',
    type: [CityResponseDto],
  })
  async getAllCities(): Promise<CityResponseDto[]> {
    return this.cityService.getAllCities();
  }

  @Get('name/:name')
  @ApiOperation({ 
    summary: 'Get city by name',
    description: 'Retrieve detailed information about a specific city by its name',
  })
  @ApiParam({ 
    name: 'name', 
    description: 'City name', 
    type: String,
    example: 'Mumbai',
  })
  @ApiResponse({
    status: 200,
    description: 'City retrieved successfully',
    type: CityResponseDto,
  })
  @ApiResponse({ status: 404, description: 'City not found' })
  async getCityByName(@Param('name') name: string): Promise<CityResponseDto> {
    return this.cityService.getCityByName(name);
  }
}