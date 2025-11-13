// app.js
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';

import carbonRoutes from './routes/carbon.routes.js';
import energyRoutes from './routes/energy.routes.js';
import weatherRoutes from './routes/weather.routes.js';
import gasRoutes from './routes/gas.routes.js';
import firestoreTestRoute from './routes/firestoreTestRoute.js';
import otpRoute from './routes/OTPRoute.js';
import resetRoutes from "./routes/resetRoutes.js";
import usageOverviewRoutes from './routes/usageOverview.routes.js';
import chatbotRoutes from './routes/chatbot.js'; 

const app = express();

// Request logging middleware
app.use((req, res, next) => {
  console.log(`Incoming request: ${req.method} ${req.path}`);
  next();
});

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Master-Key', 'X-Bin-Meta']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/carbon', carbonRoutes);
app.use('/energy', energyRoutes);
app.use('/weather', weatherRoutes);
app.use('/gas-consumption', gasRoutes);
app.use('/test', firestoreTestRoute);
app.use('/auth', otpRoute);
app.use("/auth", resetRoutes);
app.use('/usage-overview', usageOverviewRoutes);
app.use('/chat', chatbotRoutes); 

// Home route
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Energy and Carbon Calculator API',
    endpoints: [
      { path: '/carbon', description: 'Carbon Footprint Calculator' },
      { path: '/energy', description: 'Electricity Consumption Calculator' },
      { path: '/gas-consumption', description: 'Gas Consumption Calculator' },
      { path: '/weather', description: 'Weather & Energy Advice' },
      { path: '/usage-overview', description: 'Energy Usage Overview' },
      { path: '/chat', description: 'Smart Energy Chatbot' } 
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({
    status: 'error',
    message: "An unexpected error occurred",
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export default app;
