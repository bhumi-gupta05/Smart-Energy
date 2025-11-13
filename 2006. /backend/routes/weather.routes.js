// routes/weather.routes.js
import express from 'express';
import { WeatherController } from '../controllers/weather.controller.js';

const router = express.Router();

// API route for getting weather data for a specific region
router.get('/data', WeatherController.getWeatherData);

export default router;