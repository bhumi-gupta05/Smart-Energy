import { fetchJSON, getConsumptionFeedback } from '../utils/helpers.js';
import { NATIONAL_AVERAGES, REGIONS, FLAT_TYPES } from '../utils/constants.js';

/**
 * Get regional energy consumption data
 * @param {import('express').Request} req - Express request object
 * @param {import('express').Response} res - Express response object
 */
export const getRegionalData = async (req, res) => {
  try {
    // Get the data from JSONBin
    const data = await fetchJSON();

    if (!data) {
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve data from external source.'
      });
    }

    // Return the complete regional data set
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching regional data:', error);
    res.status(500).json({
      success: false,
      message: 'An unexpected error occurred.',
      error: error.message
    });
  }
};

/**
 * Calculate energy consumption comparison with regional and national averages
 * @param {import('express').Request} req - Express request object
 * @param {import('express').Response} res - Express response object
 */
export const calculateComparison = async (req, res) => {
  // Extract parameters from request body or query
  const { region, dwellingType, month, usage } = req.body;

  // Input validation
  if (!region || !dwellingType || !month || usage === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Missing required parameters. Please provide region, dwellingType, month, and usage.'
    });
  }

  // Check for valid dwelling type
  if (!FLAT_TYPES[dwellingType]) {
    return res.status(400).json({
      success: false,
      message: `Invalid dwelling type: ${dwellingType}. Valid types are: ${Object.keys(FLAT_TYPES).join(', ')}`
    });
  }

  // Check for valid region
  const allRegions = Object.values(REGIONS).flat();
  if (!allRegions.includes(region)) {
    return res.status(400).json({
      success: false,
      message: `Invalid region: ${region}. Valid regions are: ${allRegions.join(', ')}`
    });
  }

  try {
    // Fetch regional data
    const data = await fetchJSON();
    if (!data) {
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve data from external source.'
      });
    }

    const numericUsage = parseFloat(usage);
    const monthIndex = parseInt(month);
    const nationalAverage = NATIONAL_AVERAGES[dwellingType];

    // Get regional average
    const averageRegionalUsage =
      data[dwellingType] && data[dwellingType][region]
        ? data[dwellingType][region][monthIndex]
        : null;

    if (!averageRegionalUsage) {
      return res.status(404).json({
        success: false,
        message: `Data for region ${region}, dwelling type ${dwellingType}, month ${monthIndex} is unavailable.`
      });
    }

    // Calculate percentage differences
    const percentDifferenceRegional = ((numericUsage - averageRegionalUsage) / averageRegionalUsage) * 100;
    const percentDifferenceNational = ((numericUsage - nationalAverage) / nationalAverage) * 100;

    // Generate feedback
    const regionalFeedback = getConsumptionFeedback(
      numericUsage,
      averageRegionalUsage,
      Math.abs(percentDifferenceRegional)
    );

    const nationalFeedback = getConsumptionFeedback(
      numericUsage,
      nationalAverage,
      Math.abs(percentDifferenceNational)
    );

    // Calculate carbon footprint
    const EMISSION_FACTOR = 0.412;
    const TREE_CO2_ABSORPTION = 1.75;

    const co2Emissions = numericUsage * EMISSION_FACTOR;
    const treesNeeded = Math.ceil(co2Emissions / TREE_CO2_ABSORPTION);

    // Return the comparison results
    res.status(200).json({
      success: true,
      data: {
        region,
        dwellingType,
        month: monthIndex,
        monthName: new Date(0, monthIndex - 1).toLocaleString('default', { month: 'long' }),
        userConsumption: numericUsage,
        regionalAverage: averageRegionalUsage,
        nationalAverage,
        percentDifferenceRegional: parseFloat(percentDifferenceRegional.toFixed(2)),
        percentDifferenceNational: parseFloat(percentDifferenceNational.toFixed(2)),
        regionalFeedback,
        nationalFeedback,
        carbonFootprint: {
          co2Emissions: parseFloat(co2Emissions.toFixed(2)),
          treesNeeded
        }
      }
    });
  } catch (error) {
    console.error('Error in energy calculation:', error);
    res.status(500).json({
      success: false,
      message: 'An unexpected error occurred.',
      error: error.message
    });
  }
};

/**
 * Get available regions and dwelling types
 * @param {import('express').Request} req - Express request object
 * @param {import('express').Response} res - Express response object
 */
export const getMetadata = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      regions: REGIONS,
      dwellingTypes: Object.keys(FLAT_TYPES),
      flatTypes: FLAT_TYPES,
      nationalAverages: NATIONAL_AVERAGES
    }
  });
};

export const EnergyConsumptionController = {
  getRegionalData,
  calculateComparison,
  getMetadata
};