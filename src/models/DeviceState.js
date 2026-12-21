const { pool } = require('../config/db');

const DEFAULT_DEVICE_ID = 'roof-system-001';

const COLUMN_MAP = {
  pumpStatus: 'pump_status',
  automaticMode: 'automatic_mode',
  moistureThreshold: 'moisture_threshold',
  weatherCheckEnabled: 'weather_check_enabled',
  lastHeartbeat: 'last_heartbeat',
};

const formatDeviceState = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    deviceId: row.device_id,
    pumpStatus: row.pump_status,
    automaticMode: row.automatic_mode,
    moistureThreshold: row.moisture_threshold,
    weatherCheckEnabled: row.weather_check_enabled,
    lastHeartbeat: row.last_heartbeat,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const getOrCreate = async (deviceId = DEFAULT_DEVICE_ID) => {
  const { rows } = await pool.query(
    'SELECT * FROM device_states WHERE device_id = $1 LIMIT 1',
    [deviceId]
  );

  if (rows.length > 0) {
    return formatDeviceState(rows[0]);
  }

  const inserted = await pool.query(
    `INSERT INTO device_states (device_id)
     VALUES ($1)
     ON CONFLICT (device_id) DO UPDATE SET device_id = EXCLUDED.device_id
     RETURNING *`,
    [deviceId]
  );

  return formatDeviceState(inserted.rows[0]);
};

const updateByDeviceId = async (deviceId = DEFAULT_DEVICE_ID, updates = {}) => {
  const setClauses = [];
  const values = [];

  for (const [key, column] of Object.entries(COLUMN_MAP)) {
    if (updates[key] !== undefined) {
      values.push(updates[key]);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return getOrCreate(deviceId);
  }

  setClauses.push('updated_at = NOW()');
  values.push(deviceId);

  const { rows } = await pool.query(
    `UPDATE device_states
     SET ${setClauses.join(', ')}
     WHERE device_id = $${values.length}
     RETURNING *`,
    values
  );

  if (rows.length > 0) {
    return formatDeviceState(rows[0]);
  }

  // Fallback if the device row was deleted after startup
  await getOrCreate(deviceId);
  const retried = await pool.query(
    `UPDATE device_states
     SET ${setClauses.join(', ')}
     WHERE device_id = $${values.length}
     RETURNING *`,
    values
  );

  return formatDeviceState(retried.rows[0]);
};

module.exports = {
  getOrCreate,
  updateByDeviceId,
};
