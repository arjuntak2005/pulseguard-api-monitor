const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');
const { pingMonitor } = require('../services/pingService');

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

const calculateMetrics = (checks) => {
  const total = checks.length;
  if (total === 0) {
    return {
      uptime24h: null,
      avgLatencyMs: 0,
      totalChecks24h: 0,
      lastStatusCode: null,
      lastResponseTimeMs: null,
    };
  }

  const upCount = checks.filter((c) => c.isUp).length;
  const totalLatency = checks.reduce((sum, c) => sum + c.responseTimeMs, 0);
  const latest = checks[0];

  return {
    uptime24h: Number(((upCount / total) * 100).toFixed(2)),
    avgLatencyMs: Math.round(totalLatency / total),
    totalChecks24h: total,
    lastStatusCode: latest.statusCode,
    lastResponseTimeMs: latest.responseTimeMs,
  };
};

const createMonitor = async (req, res, next) => {
  try {
    const {
      name,
      url,
      method = 'GET',
      intervalSeconds = 60,
      expectedStatus = 200,
      timeoutMs = 5000,
    } = req.body;

    const monitor = await Monitor.create({
      name: name.trim(),
      url: url.trim(),
      method,
      intervalSeconds: Number(intervalSeconds),
      expectedStatus: Number(expectedStatus),
      timeoutMs: Number(timeoutMs),
      isActive: true,
      currentStatus: 'pending',
      consecutiveFailures: 0,
    });

    res.status(201).json(monitor);
  } catch (error) {
    next(error);
  }
};

const getMonitors = async (_req, res, next) => {
  try {
    const since = new Date(Date.now() - TWENTY_FOUR_HOURS_MS);
    const monitors = await Monitor.find().sort({ createdAt: -1 }).lean();

    const monitorIds = monitors.map((m) => m._id);
    const checks = await Check.find({
      monitorId: { $in: monitorIds },
      checkedAt: { $gte: since },
    })
      .sort({ checkedAt: -1 })
      .lean();

    const checksByMonitor = new Map();
    for (const check of checks) {
      const key = String(check.monitorId);
      if (!checksByMonitor.has(key)) {
        checksByMonitor.set(key, []);
      }
      checksByMonitor.get(key).push(check);
    }

    const payload = monitors.map((monitor) => {
      const monitorChecks = checksByMonitor.get(String(monitor._id)) || [];
      return {
        ...monitor,
        ...calculateMetrics(monitorChecks),
      };
    });

    res.json(payload);
  } catch (error) {
    next(error);
  }
};

const getMonitorById = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id).lean();
    if (!monitor) {
      return res.status(404).json({ error: 'Monitor not found.' });
    }

    const [checks, incidents] = await Promise.all([
      Check.find({ monitorId: monitor._id }).sort({ checkedAt: -1 }).limit(50).lean(),
      Incident.find({ monitorId: monitor._id }).sort({ startedAt: -1 }).lean(),
    ]);

    const since = Date.now() - TWENTY_FOUR_HOURS_MS;
    const recent24h = checks.filter((c) => new Date(c.checkedAt).getTime() >= since);

    res.json({
      monitor: {
        ...monitor,
        ...calculateMetrics(recent24h),
      },
      checks,
      incidents,
    });
  } catch (error) {
    next(error);
  }
};

const updateMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) {
      return res.status(404).json({ error: 'Monitor not found.' });
    }

    const allowedFields = [
      'name',
      'url',
      'method',
      'intervalSeconds',
      'expectedStatus',
      'timeoutMs',
      'isActive',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'name' || field === 'url') {
          monitor[field] = req.body[field].trim();
        } else if (field === 'intervalSeconds' || field === 'expectedStatus' || field === 'timeoutMs') {
          monitor[field] = Number(req.body[field]);
        } else {
          monitor[field] = req.body[field];
        }
      }
    }

    if (req.body.isActive === false) {
      monitor.currentStatus = 'paused';
    } else if (req.body.isActive === true && monitor.currentStatus === 'paused') {
      monitor.currentStatus = 'pending';
    }

    await monitor.save();
    res.json(monitor);
  } catch (error) {
    next(error);
  }
};

const deleteMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findByIdAndDelete(req.params.id);
    if (!monitor) {
      return res.status(404).json({ error: 'Monitor not found.' });
    }

    await Promise.all([
      Check.deleteMany({ monitorId: monitor._id }),
      Incident.deleteMany({ monitorId: monitor._id }),
    ]);

    res.json({ message: 'Monitor and associated logs deleted.' });
  } catch (error) {
    next(error);
  }
};

const manualPing = async (req, res, next) => {
  try {
    const result = await pingMonitor(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Monitor not found.' });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getIncidents = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status === 'open' || status === 'resolved') {
      filter.status = status;
    }

    const incidents = await Incident.find(filter)
      .populate('monitorId', 'name url method currentStatus')
      .sort({ startedAt: -1 })
      .lean();

    res.json(incidents);
  } catch (error) {
    next(error);
  }
};

const getPublicStatus = async (_req, res, next) => {
  try {
    const since = new Date(Date.now() - TWENTY_FOUR_HOURS_MS);
    const [monitors, openIncidents] = await Promise.all([
      Monitor.find({ isActive: true }).sort({ name: 1 }).lean(),
      Incident.countDocuments({ status: 'open' }),
    ]);

    const services = await Promise.all(
      monitors.map(async (monitor) => {
        const recentChecks = await Check.find({ monitorId: monitor._id })
          .sort({ checkedAt: -1 })
          .limit(30)
          .lean();

        const checks24h = recentChecks.filter((c) => new Date(c.checkedAt) >= since);
        const metrics = calculateMetrics(checks24h.length > 0 ? checks24h : recentChecks);

        return {
          _id: monitor._id,
          name: monitor.name,
          url: monitor.url,
          method: monitor.method,
          currentStatus: monitor.currentStatus,
          lastCheckedAt: monitor.lastCheckedAt,
          ...metrics,
          recentChecks: recentChecks.slice(0, 30).reverse(),
        };
      })
    );

    const operationalCount = services.filter((s) => s.currentStatus !== 'down').length;
    const hasOutage = services.some((s) => s.currentStatus === 'down');

    res.json({
      overallStatus: hasOutage ? 'partial_outage' : 'operational',
      activeMonitors: services.length,
      operationalMonitors: operationalCount,
      openIncidents,
      updatedAt: new Date().toISOString(),
      services,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  deleteMonitor,
  manualPing,
  getIncidents,
  getPublicStatus,
};
