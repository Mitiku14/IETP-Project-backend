const { Pool } = require('pg');

const isProduction =
  process.env.DATABASE_URL?.includes('render.com') ||
  process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('PostgreSQL Connected');
    client.release();
  } catch (error) {
    console.error(`PostgreSQL Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS device_states (
        id SERIAL PRIMARY KEY,
        device_id VARCHAR(100) UNIQUE NOT NULL DEFAULT 'roof-system-001',
        pump_status BOOLEAN NOT NULL DEFAULT FALSE,
        automatic_mode BOOLEAN NOT NULL DEFAULT TRUE,
        moisture_threshold DOUBLE PRECISION NOT NULL DEFAULT 40,
        weather_check_enabled BOOLEAN NOT NULL DEFAULT TRUE,
        last_heartbeat TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sensor_data (
        id SERIAL PRIMARY KEY,
        soil_moisture DOUBLE PRECISION NOT NULL,
        temperature DOUBLE PRECISION NOT NULL,
        humidity DOUBLE PRECISION NOT NULL,
        battery_level DOUBLE PRECISION NOT NULL,
        is_raining BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sensor_data_created_at ON sensor_data (created_at DESC);
    `);

    await pool.query(`
      INSERT INTO device_states (device_id)
      VALUES ('roof-system-001')
      ON CONFLICT (device_id) DO NOTHING;
    `);

    console.log('PostgreSQL Tables Initialized');
  } catch (error) {
    console.error(`PostgreSQL Initialization Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { pool, connectDB, initDB };
