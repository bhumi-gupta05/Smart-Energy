import { GRID_EMISSION_FACTOR, TREE_CO2_ABSORPTION } from './constants.js';


export const calculateCarbonFootprint = (electricityConsumption) => {
  const consumption = parseFloat(electricityConsumption);

  if (isNaN(consumption) || consumption < 0) {
    throw new Error('Invalid electricity consumption value');
  }

  // Calculate CO2 emissions
  const co2Emissions = consumption * GRID_EMISSION_FACTOR;

  // Calculate number of trees needed to offset
  const treesNeeded = co2Emissions / TREE_CO2_ABSORPTION;

  return {
    co2Emissions,
    treesNeeded
  };
};


export const determineConsumptionLevel = (consumption, range) => {
  const { min, max } = range;

  if (consumption > max) {
    return 'high';
  } else if (consumption > ((min + max) / 2)) {
    return 'moderate';
  } else {
    return 'low';
  }
};