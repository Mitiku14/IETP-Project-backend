# Roof Farming IoT Backend

A Node.js/Express REST API and Socket.IO server for an IoT roof-farming system that ingests sensor readings, automates water pump control with weather checks, and broadcasts real-time updates.

## Prerequisites

- **Node.js** and **npm**
- **PostgreSQL** database (connection string via `DATABASE_URL`)
- **OpenWeatherMap API key** (optional, for rain checks during automatic irrigation)

## Setup & Installation

1. Clone the repository and navigate to the project folder:
   ```bash
   git clone https://github.com/Mitiku14/IETP-Project-backend.git
   cd IETP-Project-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root with the required environment variables:
   ```env
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_jwt_secret
   ADMIN_SECRET=your_admin_secret
   WEATHER_API_KEY=your_openweathermap_api_key
   WEATHER_CITY=Addis Ababa
   ```
   *(If omitted, `PORT` defaults to `5000` and `WEATHER_CITY` defaults to `Addis Ababa`.)*

## Usage

Start the server:
```bash
npm start
```

Expected console output:
```text
📄 Swagger Docs available at /api-docs
PostgreSQL Connected
PostgreSQL Tables Initialized
 Server UPDATED and running at http://localhost:5000
```

Visit `http://localhost:5000/api-docs` for interactive Swagger documentation.

### Example Request & Response

Send a sensor reading to `POST /api/data/reading`:

**Request:**
```json
{
  "soilMoisture": 30,
  "temperature": 25,
  "humidity": 60,
  "batteryLevel": 85
}
```

**Response:**
```json
{
  "command": "PUMP_ON",
  "settings": {
    "threshold": 40
  }
}
```

## Key Features

- **Authentication & Role-Based Access (`/api/auth`)**: User registration and login using `bcryptjs` password hashing and JWT tokens (`user` and `admin` roles).
- **Sensor Data & History (`/api/data`)**: Saves `soilMoisture`, `temperature`, `humidity`, and `batteryLevel` readings to PostgreSQL, updates the device heartbeat, and retrieves the latest 50 readings.
- **Automated & Manual Pump Control (`/api/control`)**: Automatically switches the pump based on `moistureThreshold` and OpenWeatherMap rain status (`Rain`, `Drizzle`, `Thunderstorm`), with admin-only endpoints to toggle the pump manually or update settings.
- **Real-Time Socket.IO Events**: Emits `new_reading`, `pump_update`, and `system_alert` (critical low-battery warning when `batteryLevel < 20`) to connected clients.
- **Swagger Documentation**: Serves OpenAPI 3.0 documentation at `/api-docs`.
