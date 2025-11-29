# Weather Analytics API

![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)

A production-ready weather analytics API built with NestJS, providing real-time weather data, forecasting, and intelligent analytics across multiple cities.

## 🌟 Features

- **Real-time Weather Data** - Fetch current weather conditions for any city
- **5-Day Forecasting** - Get detailed weather forecasts
- **Multi-City Analytics** - Compare weather across multiple cities simultaneously
- **Intelligent Caching** - Redis-powered caching for optimal performance
- **Auto-Save Architecture** - Automatic storage of weather data in PostgreSQL
- **Weather Warnings** - Smart alerts for extreme weather conditions
- **Production-Ready** - Built with enterprise patterns and best practices

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│   Client    │────▶│  Weather API     │────▶│  OpenWeather│
│  (Postman)  │     │  (NestJS)        │     │  Map API    │
└─────────────┘     └──────────────────┘     └─────────────┘
                            │
                    ┌───────┴───────┐
                    ▼               ▼
              ┌──────────┐    ┌──────────┐
              │  Redis   │    │PostgreSQL│
              │  Cache   │    │ Database │
              └──────────┘    └──────────┘
```

### Service Architecture

- **WeatherApiService** - Handles external API communication
- **WeatherCacheService** - Manages Redis caching layer
- **WeatherAnalyticsService** - Performs data aggregation and analysis
- **WeatherService** - Orchestrates all operations
- **CityService** - Manages city data and auto-creation

## 📋 Prerequisites

- Node.js (v18.x or higher)
- PostgreSQL (v14 or higher)
- Redis (v7 or higher)
- OpenWeatherMap API Key (Free tier available)

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/vimalbhoutekar/weather-analytics-api.git
cd weather-analytics-api

# Install dependencies
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Application
NODE_TYPE=master
NODE_ENV=development
APP_ENV=development
PORT=9001
CLUSTER_WORKERS=4

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/weather_db?schema=public"

# Redis
REDIS_URI="redis://localhost:6379"

# Storage
STORAGE_DIR="./storage"

# Weather API Configuration
OPENWEATHER_API_KEY=your_api_key_here
OPENWEATHER_API_BASE_URL=https://api.openweathermap.org/data/2.5
WEATHER_CACHE_ENABLED=true
WEATHER_CACHE_TTL=300
HOT_CITY_THRESHOLD=30
WARNING_THRESHOLD=35
WEATHER_UNIT=metric
WEATHER_REQUEST_TIMEOUT=5000

# JWT Configuration
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

### 3. Get OpenWeatherMap API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Generate an API key from your dashboard
4. Add it to your `.env` file

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed database
npx prisma db seed
```

### 5. Start Redis

```bash
# Using Docker
docker run -d -p 6379:6379 redis:7-alpine

# Or install locally based on your OS
```

### 6. Run the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at: `http://localhost:9001`

Swagger documentation: `http://localhost:9001/api`

## 📚 API Documentation

### Base URL
```
http://localhost:9001
```

### Authentication

Most endpoints are public. Cache management requires JWT authentication.

```bash
# Login to get token
POST /auth/login
{
  "email": "admin@example.com",
  "password": "password"
}
```

### Core Endpoints

#### 1. Analyze Multiple Cities

**POST** `/weather/analyze`

Fetch and analyze weather data across multiple cities.

**Request:**
```json
{
  "cities": ["London", "New York", "Tokyo", "Mumbai", "Dubai"],
  "hotCityThreshold": 30
}
```

**Response:**
```json
{
  "averageTemperature": 24.5,
  "highestTemperature": {
    "city": "Dubai",
    "temp": 35.2
  },
  "lowestTemperature": {
    "city": "London",
    "temp": 15.8
  },
  "hotCities": ["Dubai", "Mumbai"],
  "threshold": 30,
  "totalCities": 5,
  "successfulFetches": 5,
  "failedFetches": 0,
  "analyzedAt": "2024-01-15T10:30:00Z",
  "errors": []
}
```

#### 2. Get City Analytics

**GET** `/weather/analytics/:cityName`

Get complete weather analytics including current conditions, forecast, and warnings.

**Example:** `/weather/analytics/Mumbai`

**Response:**
```json
{
  "city": "Mumbai",
  "current": {
    "temperature": 32.5,
    "feelsLike": 36.2,
    "humidity": 75,
    "pressure": 1013,
    "description": "partly cloudy",
    "windSpeed": 5.2
  },
  "forecast": {
    "next5Days": [
      {
        "date": "2024-01-16",
        "tempMin": 26.5,
        "tempMax": 33.8,
        "description": "sunny"
      }
      // ... 4 more days
    ]
  },
  "warnings": [
    {
      "type": "HIGH_TEMPERATURE",
      "message": "High temperature alert: 35°C",
      "severity": "MEDIUM"
    }
  ],
  "analyzedAt": "2024-01-15T10:30:00Z"
}
```

#### 3. Get Current Weather Only

**GET** `/weather/current/:cityName`

Quick endpoint for current weather only (faster response).

**Example:** `/weather/current/Delhi`

#### 4. List All Cities

**GET** `/cities`

Get all tracked cities in the system.

#### 5. Get City Details

**GET** `/cities/name/:name`

Get detailed information about a specific city.

#### 6. Clear Cache (Protected)

**DELETE** `/weather/cache`

Clear all weather cache. Requires authentication.

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

## 🔧 Configuration

### Cache Settings

```env
# Enable/disable caching
WEATHER_CACHE_ENABLED=true

# Cache time-to-live (seconds)
WEATHER_CACHE_TTL=300

# 300 seconds = 5 minutes
```

### Temperature Thresholds

```env
# Temperature above this is considered "hot" (Celsius)
HOT_CITY_THRESHOLD=30

# Temperature above this triggers warnings (Celsius)
WARNING_THRESHOLD=35
```

### API Rate Limiting

OpenWeatherMap free tier limits:
- 60 calls/minute
- 1,000,000 calls/month

Caching helps stay within these limits.

## 🧪 Testing

### Manual Testing with cURL

**Test City Analytics:**
```bash
curl http://localhost:9001/weather/analytics/Mumbai
```

**Test Multi-City Analysis:**
```bash
curl -X POST http://localhost:9001/weather/analyze \
  -H "Content-Type: application/json" \
  -d '{"cities": ["London", "Tokyo", "Mumbai"]}'
```

**Clear Cache (requires auth):**
```bash
curl -X DELETE http://localhost:9001/weather/cache \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Testing with Postman

1. Import the API using Swagger JSON from `/api-json`
2. Set environment variable: `BASE_URL = http://localhost:9001`
3. Test each endpoint
4. Monitor response times with caching on/off

## 📊 Database Schema

### City Table
```sql
- id: integer (PK)
- name: string (unique)
- country: string
- latitude: float
- longitude: float
- timezone: string
- created_at: timestamp
- updated_at: timestamp
```

### WeatherData Table
```sql
- id: integer (PK)
- city_id: integer (FK)
- temperature: float
- feels_like: float
- temp_min: float
- temp_max: float
- humidity: integer
- pressure: integer
- weather_main: string
- weather_description: string
- wind_speed: float
- unit: enum (Celsius/Fahrenheit)
- fetched_at: timestamp
- created_at: timestamp
```

### WeatherForecast Table
```sql
- id: integer (PK)
- city_name: string
- date: date
- temp_min: float
- temp_max: float
- description: string
- created_at: timestamp
```

## 🐳 Docker Deployment

### Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: weather_user
      POSTGRES_PASSWORD: weather_pass
      POSTGRES_DB: weather_db
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  api:
    build: .
    ports:
      - "9001:9001"
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgresql://weather_user:weather_pass@postgres:5432/weather_db
      REDIS_URI: redis://redis:6379
      OPENWEATHER_API_KEY: ${OPENWEATHER_API_KEY}

volumes:
  postgres_data:
  redis_data:
```

### Run with Docker

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

## 🔒 Security

### Best Practices Implemented

1. **Environment Variables** - Sensitive data in `.env`
2. **JWT Authentication** - Protected admin endpoints
3. **Input Validation** - class-validator on all DTOs
4. **Rate Limiting** - Caching prevents API abuse
5. **Error Handling** - No sensitive data in error responses
6. **CORS Configuration** - Configurable origins
7. **Helmet** - Security headers enabled

### Production Checklist

- [ ] Change all default passwords
- [ ] Use strong JWT secret
- [ ] Enable HTTPS
- [ ] Set up firewall rules
- [ ] Configure proper CORS origins
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts
- [ ] Regular security updates
- [ ] Database backups scheduled

## 📈 Performance

### Optimization Features

- **Redis Caching** - 5-minute TTL reduces API calls by ~90%
- **Parallel Processing** - Multiple cities fetched simultaneously
- **Database Indexing** - Optimized queries on city and date
- **Graceful Degradation** - Works even if Redis is down
- **Connection Pooling** - Efficient database connections

### Benchmarks

Without caching:
- Single city: ~200-300ms
- 5 cities: ~1-1.5s

With caching:
- Single city: ~10-20ms (cached)
- 5 cities: ~50-100ms (all cached)

## 🛠️ Troubleshooting

### Common Issues

**Issue: "API key not configured"**
```bash
# Verify .env file has valid API key
cat .env | grep OPENWEATHER_API_KEY

# Restart application after adding key
npm run start:dev
```

**Issue: "Redis connection failed"**
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Or restart Redis
docker restart <redis-container>
```

**Issue: "Database migration failed"**
```bash
# Reset database
npx prisma migrate reset

# Run migrations again
npx prisma migrate dev
```

**Issue: "City not found"**
```bash
# Use exact city name (case-insensitive)
# Try different variations:
# "New York" or "Mumbai" or "London"
```

## 📖 Project Structure

```
src/
├── weather/              # Weather module
│   ├── dto/             # Data transfer objects
│   ├── weather.controller.ts
│   ├── weather.service.ts
│   ├── weather-api.service.ts
│   ├── weather-analytics.service.ts
│   ├── weather-cache.service.ts
│   ├── weather.module.ts
│   └── weather.constants.ts
│
├── city/                # City management module
│   ├── dto/
│   ├── city.controller.ts
│   ├── city.service.ts
│   └── city.module.ts
│
├── common/              # Shared utilities
│   ├── types/
│   │   ├── index.ts
│   │   └── weather.types.ts
│   ├── guards/
│   ├── decorators/
│   └── ...
│
├── configs/             # Configuration files
│   ├── weather.config.ts
│   └── ...
│
├── prisma/              # Database layer
│   └── schema.prisma
│
└── ...                  # Other modules (auth, admin, users)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Vimal Bhoutekar**

## 📞 Support

For issues and questions:
- Email: vimalbhoutekar@gmail.com

## 🗺️ Roadmap

- [ ] Add weather alerts via email/SMS
- [ ] Historical weather data analysis
- [ ] Weather prediction using ML
- [ ] GraphQL API support
- [ ] Mobile app integration
- [ ] Multi-language support
- [ ] Advanced data visualization
- [ ] Weather comparison charts

---

**Built with ❤️ using NestJS**