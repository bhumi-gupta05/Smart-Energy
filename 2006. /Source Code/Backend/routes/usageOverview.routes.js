// routes/usageOverview.routes.js
import express from 'express';
import {
  calculateEnergyCosts,
  getEnergyUsageByMonthYear
} from '../controllers/usageOverview.controller.js';

const router = express.Router();

router.post('/calculate-costs', calculateEnergyCosts);
router.get('/usage/:homeId/:year/:month', getEnergyUsageByMonthYear);

export default router;