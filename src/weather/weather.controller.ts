import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { WeatherService } from './weather.service';
import {
  AnalyzeCitiesRequestDto,
  AnalyzeCitiesResponseDto,
  CityAnalyticsResponseDto,
} from './dto';
import { AccessGuard, JwtAuthGuard, Roles, RolesGuard, UserType } from '@Common';

@ApiTags('Weather')
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('analyze')
  @ApiOperation({
    summary: 'Analyze weather across multiple cities',
    description:
      'Compare weather data across multiple cities and get aggregated analytics including hottest/coldest cities, average temperature, and hot cities above threshold',
  })
  @ApiResponse({
    status: 200,
    description: 'Cities analysis completed successfully',
    type: AnalyzeCitiesResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async analyzeCities(
    @Body() dto: AnalyzeCitiesRequestDto,
  ): Promise<AnalyzeCitiesResponseDto> {
    const result = await this.weatherService.analyzeCities(
      dto.cities,
      dto.hotCityThreshold,
    );

    return {
      ...result,
      errors: result.errors || [],
    };
  }

  @Get('analytics/:cityName')
  @ApiOperation({
    summary: 'Get complete weather analytics for a city',
    description:
      'Fetch current weather, 5-day forecast, and weather warnings for a specific city',
  })
  @ApiParam({
    name: 'cityName',
    description: 'Name of the city',
    type: String,
    example: 'Mumbai',
  })
  @ApiResponse({
    status: 200,
    description: 'Weather analytics retrieved successfully',
    type: CityAnalyticsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - City not found or API error',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getCityAnalytics(
    @Param('cityName') cityName: string,
  ): Promise<CityAnalyticsResponseDto> {
    return this.weatherService.getCityAnalytics(cityName);
  }

  @Get('current/:cityName')
  @ApiOperation({
    summary: 'Get current weather for a city',
    description:
      'Fetch only the current weather conditions for a specific city (quick response)',
  })
  @ApiParam({
    name: 'cityName',
    description: 'Name of the city',
    type: String,
    example: 'Delhi',
  })
  @ApiResponse({
    status: 200,
    description: 'Current weather retrieved successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - City not found' })
  async getCurrentWeather(@Param('cityName') cityName: string) {
    const analytics = await this.weatherService.getCityAnalytics(cityName);
    return {
      city: analytics.city,
      current: analytics.current,
      analyzedAt: analytics.analyzedAt,
    };
  }

  @Delete('cache')
  @Roles(UserType.Admin)
  @UseGuards(JwtAuthGuard, AccessGuard, RolesGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Clear all weather cache',
    description:
      'Remove all cached weather data from Redis (useful for testing and forcing fresh data)',
  })
  @ApiResponse({
    status: 200,
    description: 'Cache cleared successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Weather cache cleared successfully',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async clearCache(): Promise<{ message: string }> {
    return this.weatherService.clearCache();
  }
}
