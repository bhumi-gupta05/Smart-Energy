import express from 'express';
import { EnergyConsumptionController } from '../controllers/energy.controller.js';

const router = express.Router();

// API endpoints for energy data
router.get('/regional-data', EnergyConsumptionController.getRegionalData);
router.post('/compare', EnergyConsumptionController.calculateComparison);
router.get('/metadata', EnergyConsumptionController.getMetadata);

export default router;