require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');

const sampleMonitors = [
  {
    name: 'JSONPlaceholder Posts API',
    url: 'https://jsonplaceholder.typicode.com/posts/1',
    method: 'GET',
    intervalSeconds: 60,
    expectedStatus: 200,
    timeoutMs: 5000,
    isActive: true,
    currentStatus: 'up',
    consecutiveFailures: 0,
  },
  {
    name: 'GitHub Public API',
    url: 'https://api.github.com',
    method: 'GET',
    intervalSeconds: 60,
    expectedStatus: 200,
    timeoutMs: 5000,
    isActive: true,
    currentStatus: 'up',
    consecutiveFailures: 0,
  },
  {
    name: 'HTTPBin Status OK',
    url: 'https://httpbin.org/status/200',
    method: 'HEAD',
    intervalSeconds: 300,
    expectedStatus: 200,
    timeoutMs: 5000,
    isActive: true,
    currentStatus: 'pending',
    consecutiveFailures: 0,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Monitor.deleteMany({});
    await Check.deleteMany({});
    await Incident.deleteMany({});

    const now = Date.now();
    const createdMonitors = await Monitor.insertMany(
      sampleMonitors.map((m) => ({
        ...m,
        lastCheckedAt: m.currentStatus === 'pending' ? null : new Date(now - 60 * 1000),
      }))
    );

    const sampleChecks = [];
    for (const monitor of createdMonitors.slice(0, 2)) {
      for (let i = 11; i >= 0; i -= 1) {
        sampleChecks.push({
          monitorId: monitor._id,
          statusCode: 200,
          responseTimeMs: 90 + Math.floor(Math.random() * 110),
          isUp: true,
          errorMessage: null,
          checkedAt: new Date(now - i * 5 * 60 * 1000),
        });
      }
    }

    await Check.insertMany(sampleChecks);

    console.log(`Seeded ${createdMonitors.length} monitors and ${sampleChecks.length} checks.`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
