import { NATIONAL_AVERAGES_ENERGY, REGIONS, FLAT_TYPES_ENERGY } from '../utils/constants.js';
import { fetchJSON, getConsumptionFeedback, calculateGasCost } from '../utils/energyHelper.js';

export const calculateGasConsumption = async (req, res) => {
  try {
    const { region, dwellingType, month, usage } = req.body;

    // Check for invalid household type or region
    if (
      !FLAT_TYPES_ENERGY[dwellingType] ||
      !Object.values(REGIONS).flat().includes(region)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid dwelling type or region provided."
      });
    }

    const data = await fetchJSON();
    if (!data) {
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve gas consumption data from database."
      });
    }

    // Regional Comparison
    if (!data[dwellingType] || !data[dwellingType][region]) {
      return res.status(400).json({
        success: false,
        message: "Invalid dwelling type or region not found in our database."
      });
    }

    const monthIndex = parseInt(month);
    const averageRegionalUsage = data[dwellingType][region][monthIndex];
    const numericUsage = parseFloat(usage);

    if (!averageRegionalUsage) {
      return res.status(404).json({
        success: false,
        message: "Data for this month is unavailable in our records."
      });
    }

    const percentDifferenceRegional =
      ((numericUsage - averageRegionalUsage) / averageRegionalUsage) * 100;

    // Use the provided helper function for feedback
    const regionalFeedback = getConsumptionFeedback(
      numericUsage,
      averageRegionalUsage,
      Math.abs(percentDifferenceRegional)
    );

    // National Comparison
    const nationalAverage = NATIONAL_AVERAGES_ENERGY[dwellingType];
    const percentDifferenceNational =
      ((numericUsage - nationalAverage) / nationalAverage) * 100;

    // Use the provided helper function for national feedback
    const nationalFeedback = getConsumptionFeedback(
      numericUsage,
      nationalAverage,
      Math.abs(percentDifferenceNational)
    );

    // Calculate estimated gas cost
    const estimatedCost = calculateGasCost(numericUsage);

    // Get month name from number
    const monthName = new Date(0, monthIndex - 1).toLocaleString('default', { month: 'long' });

    // Return JSON response
    res.json({
      success: true,
      data: {
        regional: {
          region,
          dwellingType,
          month: monthName,
          monthNumber: monthIndex,
          averageUsage: averageRegionalUsage,
          yourUsage: numericUsage,
          percentDifference: percentDifferenceRegional.toFixed(2),
          category: regionalFeedback.category,
          feedback: regionalFeedback.message,
          tips: regionalFeedback.tips,
        },
        national: {
          averageUsage: nationalAverage,
          percentDifference: percentDifferenceNational.toFixed(2),
          category: nationalFeedback.category,
          feedback: nationalFeedback.message,
          tips: nationalFeedback.tips,
        },
        cost: {
          estimatedMonthlyCost: estimatedCost
        }
      }
    });
  } catch (error) {
    console.error("Gas calculation error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred while processing your request."
    });
  }
};

export const getGasMetadata = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      regions: REGIONS,
      dwellingTypes: Object.keys(FLAT_TYPES_ENERGY),
      flatTypes: FLAT_TYPES_ENERGY,
      nationalAverages: NATIONAL_AVERAGES_ENERGY
    }
  });
};

export const GasConsumptionController = {
  calculateGasConsumption,
  getGasMetadata
};