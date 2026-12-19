require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const monitorRoutes = require('./routes/monitorRoutes');
const errorHandler = require('./middleware/errorHandler');
const { startScheduler } = require('./workers/scheduler');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'pulseguard-backend',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', monitorRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`PulseGuard API listening on port ${PORT}`);
    });
    startScheduler();
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
