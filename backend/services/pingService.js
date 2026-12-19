const axios = require('axios');
const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');

const FAILURE_DEBOUNCE_THRESHOLD = 2;

const executeHttpPing = async (monitor) => {
  const start = Date.now();
  let statusCode = null;
  let isUp = false;
  let errorMessage = null;

  try {
    const response = await axios({
      url: monitor.url,
      method: monitor.method || 'GET',
      timeout: monitor.timeoutMs || 5000,
      validateStatus: () => true,
      headers: {
        'User-Agent': 'PulseGuard-Monitor/1.0',
      },
    });

    statusCode = response.status;
    isUp = statusCode === monitor.expectedStatus;

    if (!isUp) {
      errorMessage = `Expected HTTP ${monitor.expectedStatus}, received ${statusCode}`;
    }
  } catch (error) {
    isUp = false;
    if (error.code === 'ECONNABORTED') {
      errorMessage = `Request timed out after ${monitor.timeoutMs || 5000}ms`;
    } else {
      errorMessage = error.message || 'Network error';
    }
  }

  const responseTimeMs = Math.max(0, Date.now() - start);
  return { statusCode, responseTimeMs, isUp, errorMessage };
};

const pingMonitor = async (monitorId) => {
  const monitor = await Monitor.findById(monitorId);
  if (!monitor) {
    return null;
  }

  const now = new Date();
  const result = await executeHttpPing(monitor);

  const check = await Check.create({
    monitorId: monitor._id,
    statusCode: result.statusCode,
    responseTimeMs: result.responseTimeMs,
    isUp: result.isUp,
    errorMessage: result.errorMessage,
    checkedAt: now,
  });

  monitor.lastCheckedAt = now;

  if (result.isUp) {
    const wasDown = monitor.currentStatus === 'down';
    monitor.consecutiveFailures = 0;
    monitor.currentStatus = monitor.isActive ? 'up' : 'paused';

    if (wasDown) {
      const openIncident = await Incident.findOne({
        monitorId: monitor._id,
        status: 'open',
      }).sort({ startedAt: -1 });

      if (openIncident) {
        openIncident.status = 'resolved';
        openIncident.resolvedAt = now;
        openIncident.durationSeconds = Math.max(
          0,
          Math.round((now.getTime() - openIncident.startedAt.getTime()) / 1000)
        );
        await openIncident.save();
      }
    }
  } else {
    monitor.consecutiveFailures += 1;

    if (monitor.consecutiveFailures >= FAILURE_DEBOUNCE_THRESHOLD) {
      monitor.currentStatus = 'down';

      const existingOpenIncident = await Incident.findOne({
        monitorId: monitor._id,
        status: 'open',
      });

      if (!existingOpenIncident) {
        await Incident.create({
          monitorId: monitor._id,
          startedAt: now,
          reason: result.errorMessage || 'Endpoint check failed',
          status: 'open',
        });
      }
    }
  }

  await monitor.save();

  return { monitor, check };
};

module.exports = {
  pingMonitor,
  FAILURE_DEBOUNCE_THRESHOLD,
};
