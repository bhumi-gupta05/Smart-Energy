// utils/gasHelper.js
import fetch from 'node-fetch';
import { API_CONFIG, ENERGY_SAVING_TIPS } from './constants.js';


export async function fetchJSON() {
  try {
    console.log('Fetching from URL:', API_CONFIG.JSONBIN_URL);

    const response = await fetch(API_CONFIG.JSONBIN_URL, {
      method: 'GET',
      headers: {
        'X-Master-Key': API_CONFIG.API_KEY,
        'X-Bin-Meta': 'false',
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Full error response:', errorText);
      throw new Error(`HTTP error! Status: ${response.status}, Response: ${errorText}`);
    }

    const data = await response.json();

    // Validate the structure of the data
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data format: Expected an object');
    }

    console.log('Parsed gas data:', JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.error('Error fetching JSON:', error);
    return null;
  }
}

/**
 * Provides consumption feedback based on usage percentage difference
 * @param {number} currentUsage - Current gas usage in m³
 * @param {number} averageUsage - Average gas usage in m³
 * @param {number} percentDifference - Percentage difference from average
 * @returns {Object} Feedback object with category, message and tips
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
        ? `✅ Your gas consumption (${currentUsage.toFixed(2)} m³) is slightly above the average (${averageUsage.toFixed(2)} m³). Minor adjustments can help optimize your gas use.`
        : `✅ Your gas consumption (${currentUsage.toFixed(2)} m³) is very close to the average (${averageUsage.toFixed(2)} m³). Keep maintaining your efficient practices!`,
      tips: isHigher
        ? [
          'Use efficient cooking methods like pressure cookers',
          'Ensure gas appliances are well-maintained',
          'Use lids when cooking to reduce gas usage',
        ]
        : ENERGY_SAVING_TIPS['low'],
    };
  } else if (percentDifference <= 25) {
    return {
      category: isHigher ? 'high' : 'moderate-low',
      message: isHigher
        ? `⚠️ Your gas consumption (${currentUsage.toFixed(2)} m³) is moderately higher than the average (${averageUsage.toFixed(2)} m³). Some adjustments could help reduce your gas usage.`
        : `✨ Your gas consumption (${currentUsage.toFixed(2)} m³) is moderately lower than the average (${averageUsage.toFixed(2)} m³). Great job on gas conservation!`,
      tips: isHigher
        ? ENERGY_SAVING_TIPS['moderate']
        : [
          'Continue your gas-efficient practices',
          'Share your energy-saving strategies with neighbors',
          'Explore additional conservation methods',
        ],
    };
  } else {
    return {
      category: isHigher ? 'critical' : 'excellent',
      message: isHigher
        ? `🚨 Your gas consumption (${currentUsage.toFixed(2)} m³) is significantly higher than the average (${averageUsage.toFixed(2)} m³). Immediate action recommended to reduce gas usage!`
        : `🌟 Your gas consumption (${currentUsage.toFixed(2)} m³) is significantly lower than the average (${averageUsage.toFixed(2)} m³). Excellent gas management!`,
      tips: isHigher
        ? ENERGY_SAVING_TIPS['high']
        : [
          'Consider sharing your techniques with the community',
          'Explore other energy-efficient options',
          'Look into renewable energy alternatives',
        ],
    };
  }
}

/**
 * Calculate estimated monthly cost for gas usage
 * @param {number} gasConsumption - Gas usage in m³
 * @returns {number} Estimated cost in SGD
 */
export function calculateGasCost(gasConsumption) {
  const GAS_RATE = 0.25; // SGD per m³ from constants
  return Number((gasConsumption * GAS_RATE).toFixed(2));
}