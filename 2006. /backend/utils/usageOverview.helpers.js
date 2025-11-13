import { ELECTRICITY_RATES } from './constants.js';

export const calculateEnergyCost = (consumption, type) => {
  // Validate input
  if (typeof consumption !== 'number' || isNaN(consumption) || consumption < 0) {
    throw new Error('Invalid consumption value');
  }

  // Select appropriate rate based on type
  const rate = type === 'electricity' ? ELECTRICITY_RATES.STANDARD_RATE : ELECTRICITY_RATES.GAS_RATE;

  // Calculate estimated price
  const estimatedPrice = consumption * rate;

  return {
    consumption: consumption.toFixed(2),
    rate: rate,
    estimatedPrice: estimatedPrice
  };
};