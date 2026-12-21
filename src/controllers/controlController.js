const DeviceState = require('../models/DeviceState');

const getDeviceState = async () => {
  return DeviceState.getOrCreate('roof-system-001');
};

exports.getSystemStatus = async (req, res) => {
  try {
    const state = await getDeviceState();

  
    const now = new Date();
    const lastSeen = new Date(state.lastHeartbeat);
    const diffMs = now - lastSeen;
    const isOnline = diffMs < 5 * 60 * 1000; // 5 minutes

    res.json({
      ...state,
      onlineStatus: isOnline ? 'Online' : 'Offline',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.togglePump = async (req, res) => {
  try {
    const { status } = req.body; // true (ON) or false (OFF)
    if (typeof status !== 'boolean') {
      return res
        .status(400)
        .json({ message: 'status must be a boolean (true or false)' });
    }

    const state = await DeviceState.updateByDeviceId('roof-system-001', {
      pumpStatus: status,
      automaticMode: false, // Manual override disables auto mode temporarily
    });

    
    const io = req.app.get('socketio');
    io.emit('pump_update', { pumpStatus: status });

    res.json({
      message: `Pump turned ${status ? 'ON' : 'OFF'}`,
      pumpStatus: state.pumpStatus,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error switching pump' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { moistureThreshold, automaticMode, weatherCheckEnabled } = req.body;

    const updates = {};
    if (moistureThreshold !== undefined) {
      if (!Number.isFinite(moistureThreshold)) {
        return res
          .status(400)
          .json({ message: 'moistureThreshold must be a valid number' });
      }
      updates.moistureThreshold = moistureThreshold;
    }
    if (automaticMode !== undefined) {
      if (typeof automaticMode !== 'boolean') {
        return res
          .status(400)
          .json({ message: 'automaticMode must be a boolean' });
      }
      updates.automaticMode = automaticMode;
    }
    if (weatherCheckEnabled !== undefined) {
      if (typeof weatherCheckEnabled !== 'boolean') {
        return res
          .status(400)
          .json({ message: 'weatherCheckEnabled must be a boolean' });
      }
      updates.weatherCheckEnabled = weatherCheckEnabled;
    }

    const state = await DeviceState.updateByDeviceId('roof-system-001', updates);

    res.json({ message: 'Settings Updated', settings: state });
  } catch (error) {
    res.status(500).json({ message: 'Error updating settings' });
  }
};
