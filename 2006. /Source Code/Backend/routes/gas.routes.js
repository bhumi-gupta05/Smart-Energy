import express from 'express';
import { GasConsumptionController } from '../controllers/gas.controller.js';

const router = express.Router();

// API routes for gas consumption
router.post('/calculate', GasConsumptionController.calculateGasConsumption);
router.get('/metadata', GasConsumptionController.getGasMetadata);

export default router;