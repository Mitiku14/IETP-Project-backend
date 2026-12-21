const { pool } = require('../config/db');

const formatSensorData = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    soilMoisture: row.soil_moisture,
    temperature: row.temperature,
    humidity: row.humidity,
    batteryLevel: row.battery_level,
    isRaining: row.is_raining,
    createdAt: row.created_at,
  };
};

const create = async ({
  soilMoisture,
  temperature,
  humidity,
  batteryLevel,
  isRaining = false,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO sensor_data (soil_moisture, temperature, humidity, battery_level, is_raining)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [soilMoisture, temperature, humidity, batteryLevel, isRaining]
  );

  return formatSensorData(rows[0]);
};

const getRecent = async (limit = 50) => {
  const { rows } = await pool.query(
    'SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT $1',
    [limit]
  );

  return rows.map(formatSensorData);
};

module.exports = {
  create,
  getRecent,
};
