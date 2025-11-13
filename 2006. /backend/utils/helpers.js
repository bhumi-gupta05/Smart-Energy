import fetch from 'node-fetch';
import { API_CONFIG, ENERGY_SAVING_TIPS } from './constants.js';

/**
 * Fetches JSON data from JSONBin for Electricity
 * @returns {Promise<Object|null>} Parsed JSON data or null if error occurs
 */
export async function fetchJSON() {
  try {
    console.log('Fetching from URL:', API_CONFIG.ELECTRICITY_JSONBIN_URL);

    const response = await fetch(API_CONFIG.ELECTRICITY_JSONBIN_URL, {
      method: 'GET',
      headers: {
        'X-Master-Key': API_CONFIG.ELECTRICITY_API_KEY,
        'X-Bin-Meta': 'false',
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Full error response:', errorText);
      throw new Error(
        `HTTP error! Status: ${response.status}, Response: ${errorText}`
      );
    }

    const data = await response.json();

    // Validate the structure of the data
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data format: Expected an object');
    }

    console.log('Parsed data:', JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.error('Detailed error in fetchJSON:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
    });
    return null;
  }
}

/**
 * Provides consumption feedback based on usage percentage difference
 * @param {number} currentUsage - Current electricity usage
 * @param {number} averageUsage - Average electricity usage
 * @param {number} percentDifference - Percentage difference from average
 * @returns {Object} Feedback object with message and tips
 */
export function getConsumptionFeedback(
  currentUsage,
  averageUsage,
  percentDifference
) {
  // Validate inputs
  if (typeof currentUsage !== 'number' || typeof averageUsage !== 'number') {
    throw new Error('Invalid input: usage must be a number');
  }

  // Determine if usage is higher or lower than average
  const isHigher = currentUsage > averageUsage;

  // Determine feedback based on absolute percentage difference
  if (percentDifference <= 10) {
    return {
      category: isHigher ? 'moderate-high' : 'low',
      message: isHigher
        ? `Your electricity consumption (${currentUsage.toFixed(2)} kWh) is slightly above the average (${averageUsage.toFixed(2)} kWh). Minor adjustments can help optimize your energy use.`
        : `Your electricity consumption (${currentUsage.toFixed(2)} kWh) is very close to the average (${averageUsage.toFixed(2)} kWh). Keep maintaining your efficient practices!`,
      tips: isHigher
        ? [
          'Use smart power strips',
          'Check for energy-hungry appliances',
          'Optimize thermostat settings',
        ]
        : ENERGY_SAVING_TIPS['low'],
    };
  } else if (percentDifference <= 25) {
    return {
      category: isHigher ? 'high' : 'moderate-low',
      message: isHigher
        ? `Your electricity consumption (${currentUsage.toFixed(2)} kWh) is moderately higher than the average (${averageUsage.toFixed(2)} kWh). Some adjustments could help reduce your energy usage.`
        : `Your electricity consumption (${currentUsage.toFixed(2)} kWh) is moderately lower than the average (${averageUsage.toFixed(2)} kWh). Great job on energy conservation!`,
      tips: isHigher
        ? ENERGY_SAVING_TIPS['moderate']
        : [
          'Continue your energy-efficient practices',
          'Share your energy-saving strategies',
          'Explore additional conservation methods',
        ],
    };
  } else {
    return {
      category: isHigher ? 'critical' : 'excellent',
      message: isHigher
        ? `Your electricity consumption (${currentUsage.toFixed(2)} kWh) is significantly higher than the average (${averageUsage.toFixed(2)} kWh). Immediate action recommended to reduce energy usage!`
        : `Your electricity consumption (${currentUsage.toFixed(2)} kWh) is significantly lower than the average (${averageUsage.toFixed(2)} kWh). Excellent energy management!`,
      tips: isHigher
        ? ENERGY_SAVING_TIPS['high']
        : [
          'Explore renewable energy options',
          'Share your energy-saving techniques',
          'Consider energy efficiency consulting',
        ],
    };
  }
}

/**
 * Calculates carbon footprint based on electricity consumption
 * @param {number} electricityConsumption - Electricity usage in kWh
 * @returns {Object} Carbon emissions and equivalent trees needed
 */
export function calculateCarbonFootprint(electricityConsumption) {
  const ELECTRICITY_GRID_EMISSION_FACTOR = 0.412;
  const TREE_CO2_ABSORPTION = 1.75;

  const co2Emissions =
    electricityConsumption * ELECTRICITY_GRID_EMISSION_FACTOR;
  const treesNeeded = Math.ceil(co2Emissions / TREE_CO2_ABSORPTION);

  return {
    co2Emissions: Number(co2Emissions.toFixed(2)),
    treesNeeded,
  };
}