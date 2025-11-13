import express from 'express';
import { authenticateUser } from '../middleware/auth.middleware.js'; // Ensure you have this middleware
import { calculateCarbon, getHomeCarbonFootprint } from '../controllers/carbon.controller.js';

const router = express.Router();

// Apply authentication middleware to both routes
router.get('/home', authenticateUser, getHomeCarbonFootprint);
router.post('/calculate', authenticateUser, calculateCarbon);

export default router;