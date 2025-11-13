// controllers/usageOverview.controller.js
import { calculateEnergyCost } from '../utils/usageOverview.helpers.js';

export const calculateEnergyCosts = (req, res) => {
  const { electricity, gas } = req.body;

  try {
    const electricityResult = calculateEnergyCost(parseFloat(electricity || 0), 'electricity');
    const gasResult = calculateEnergyCost(parseFloat(gas || 0), 'gas');

    // Return JSON response
    res.json({
      success: true,
      data: {
        electricity: {
          consumption: parseFloat(electricityResult.consumption),
          rate: electricityResult.rate,
          estimatedPrice: electricityResult.estimatedPrice.toFixed(2)
        },
        gas: {
          consumption: parseFloat(gasResult.consumption),
          rate: gasResult.rate,
          estimatedPrice: gasResult.estimatedPrice.toFixed(2)
        },
        totalCost: (electricityResult.estimatedPrice + gasResult.estimatedPrice).toFixed(2)
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getEnergyUsageByMonthYear = (req, res) => {
  // This endpoint would be for direct API access
  // In our case we'll use Firebase directly from the frontend
  res.json({
    success: true,
    message: "This endpoint would provide energy usage data for a specific month and year"
  });
};