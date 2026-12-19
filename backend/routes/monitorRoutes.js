const express = require('express');
const validateMonitor = require('../middleware/validateMonitor');
const {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  deleteMonitor,
  manualPing,
  getIncidents,
  getPublicStatus,
} = require('../controllers/monitorController');

const router = express.Router();

router.post('/monitors', validateMonitor, createMonitor);
router.get('/monitors', getMonitors);
router.get('/monitors/:id', getMonitorById);
router.patch('/monitors/:id', validateMonitor, updateMonitor);
router.delete('/monitors/:id', deleteMonitor);
router.post('/monitors/:id/ping', manualPing);

router.get('/incidents', getIncidents);
router.get('/status', getPublicStatus);

module.exports = router;
