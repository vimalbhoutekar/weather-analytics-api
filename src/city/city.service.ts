import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma';
import { CityResponseDto } from './dto';

@Injectable()
export class CityService {
  private readonly logger = new Logger(CityService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get all cities
   */
  async getAllCities(): Promise<CityResponseDto[]> {
    return this.prisma.city.findMany({
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Get city by name
   */
  async getCityByName(name: string): Promise<CityResponseDto> {
    const city = await this.prisma.city.findUnique({
      where: { name },
    });

    if (!city) {
      throw new NotFoundException(`City '${name}' not found`);
    }

    return city;
  }

  /**
   * Auto-create city if not exists (Internal use)
   * Called automatically when weather data is fetched
   */
  async findOrCreateCity(
    name: string,
    country: string,
    latitude?: number,
    longitude?: number,
    timezone?: string,
  ): Promise<CityResponseDto> {
    try {
      // Try to find existing city
      let city = await this.prisma.city.findUnique({
        where: { name },
      });

      // If not found, create it
      if (!city) {
        city = await this.prisma.city.create({
          data: {
            name,
            country,
            latitude,
            longitude,
            timezone,
          },
        });
        this.logger.log(`Auto-created city: ${name}`);
      }

      return city;
    } catch (error) {
      this.logger.error(`Failed to find or create city ${name}: ${error.message}`);
      throw error;
    }
  }
}