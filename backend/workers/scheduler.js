const cron = require('node-cron');
const Monitor = require('../models/Monitor');
const { pingMonitor } = require('../services/pingService');

let scheduledTask = null;
let isCycleRunning = false;

const isMonitorDue = (monitor, nowMs) => {
  if (!monitor.lastCheckedAt) {
    return true;
  }
  const elapsedMs = nowMs - new Date(monitor.lastCheckedAt).getTime();
  return elapsedMs >= monitor.intervalSeconds * 1000;
};

const runScheduledChecks = async () => {
  if (isCycleRunning) {
    return;
  }

  isCycleRunning = true;
  try {
    const activeMonitors = await Monitor.find({ isActive: true });
    const nowMs = Date.now();
    const dueMonitors = activeMonitors.filter((monitor) => isMonitorDue(monitor, nowMs));

    if (dueMonitors.length === 0) {
      return;
    }

    const results = await Promise.allSettled(
      dueMonitors.map((monitor) => pingMonitor(monitor._id))
    );

    const failures = results.filter((result) => result.status === 'rejected');
    if (failures.length > 0) {
      console.error(`[Scheduler] ${failures.length} ping task(s) threw unexpected errors.`);
    }
  } catch (error) {
    console.error('[Scheduler] Failed to execute check cycle:', error.message);
  } finally {
    isCycleRunning = false;
  }
};

const startScheduler = () => {
  if (scheduledTask) {
    return scheduledTask;
  }

  // Runs every 30 seconds and pings only monitors whose interval has elapsed.
  scheduledTask = cron.schedule('*/30 * * * * *', runScheduledChecks);
  console.log('Scheduler started (running every 30s).');
  return scheduledTask;
};

const stopScheduler = () => {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }
};

module.exports = {
  startScheduler,
  stopScheduler,
  runScheduledChecks,
};
