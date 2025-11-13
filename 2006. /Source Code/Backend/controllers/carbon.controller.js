import {
  FLAT_TYPES,
  GRID_EMISSION_FACTOR,
  TREE_CO2_ABSORPTION,
  ENERGY_SAVING_TIPS,
} from '../utils/constants.js';
import { db } from "../config/firebase.js";
import { doc, getDoc } from 'firebase/firestore';


export const calculateCarbon = async (req, res) => {
  try {
    const { flatType, electricityConsumption, homeId, month } = req.body;

    // Validate input
    if (!flatType || !electricityConsumption || isNaN(parseFloat(electricityConsumption)) || parseFloat(electricityConsumption) <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid flat type and electricity consumption'
      });
    }

    // Get flat type consumption range
    const flatTypeRange = FLAT_TYPES[flatType];
    if (!flatTypeRange) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid flat type provided'
      });
    }

    const { min, max } = flatTypeRange;
    const consumption = parseFloat(electricityConsumption);

    // Calculate carbon footprint
    const co2Emissions = consumption * GRID_EMISSION_FACTOR;
    const treesNeeded = co2Emissions / TREE_CO2_ABSORPTION;

    // Determine consumption level and tips
    let consumptionLevel = 'low';
    if (consumption > max) {
      consumptionLevel = 'high';
    } else if (consumption > ((min + max) / 2)) {
      consumptionLevel = 'moderate';
    }

    // Select appropriate energy saving tips
    const recommendedTips = ENERGY_SAVING_TIPS[consumptionLevel] || [];

    // Determine if consumption is within range
    const isWithinRange = consumption <= max && consumption >= min;

    // Return structured data
    res.status(200).json({
      status: 'success',
      data: {
        flatType,
        homeId: homeId || null,
        month: month || null,
        electricityConsumption: consumption,
        co2Emissions: parseFloat(co2Emissions.toFixed(2)),
        treesNeeded: Math.ceil(treesNeeded),
        consumptionLevel,
        isWithinRange,
        recommendedTips,
        rangeInfo: {
          min,
          max,
          actual: consumption
        }
      }
    });
  } catch (error) {
    console.error('Error calculating carbon footprint:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error calculating carbon footprint',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get carbon footprint for a specific home and month
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const getHomeCarbonFootprint = async (req, res) => {
  try {
    // Accept either documentId directly OR build it from year and month
    const { homeId, month, year, documentId } = req.query;

    // Validate input
    if (!homeId) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing homeId parameter'
      });
    }

    // Either need documentId OR both month and year
    if (!documentId && (!month || !year)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide either documentId OR both month and year parameters'
      });
    }

    // Validate user authentication
    if (!req.user || !req.user.uid) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized access'
      });
    }

    // First, get the home details to determine flat type
    const homeDocRef = doc(db, 'users', req.user.uid, 'homes', homeId);
    const homeSnapshot = await getDoc(homeDocRef);

    if (!homeSnapshot.exists()) {
      return res.status(404).json({
        status: 'error',
        message: 'Home not found'
      });
    }

    const homeData = homeSnapshot.data();
    const flatType = homeData.flatType || '4-room'; // Default to 4-room if not specified

    // Validate flat type
    const flatTypeRange = FLAT_TYPES[flatType];
    if (!flatTypeRange) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid flat type: ${flatType}`
      });
    }

    // Use provided documentId or create one from year and month
    let docId = documentId;
    if (!docId) {
      docId = `${year}_${month}`;
    }

    // Get electricity consumption for the specific month
    const energyUsageRef = doc(
      db,
      'users',
      req.user.uid,
      'homes',
      homeId,
      'energyUsage',
      docId
    );
    const energyUsageSnapshot = await getDoc(energyUsageRef);

    // Set default values
    let consumption = 0;
    let consumptionLevel = 'low';
    let isWithinRange = true;

  // If energy data exists, extract electricity consumption
    if (energyUsageSnapshot.exists()) {
      const energyUsageData = energyUsageSnapshot.data();
      consumption = parseFloat(energyUsageData.electricity || 0);

      // Determine consumption level and range
      const { min, max } = flatTypeRange;

      // Correctly determine if consumption is within range
      isWithinRange = consumption >= min && consumption <= max;

      // Set consumption level based on where it falls
      if (consumption > max) {
        consumptionLevel = 'high';
      } else if (consumption > ((min + max) / 2)) {
        consumptionLevel = 'moderate';
      } else if (consumption >= min) {
        consumptionLevel = 'low';
      } else {
        // Below minimum - this is unusual
        consumptionLevel = 'low';
      }
    }

    // Calculate carbon footprint
    const co2Emissions = consumption * GRID_EMISSION_FACTOR;
    const treesNeeded = Math.ceil(co2Emissions / TREE_CO2_ABSORPTION);

    // Select appropriate energy saving tips
    const recommendedTips = ENERGY_SAVING_TIPS[consumptionLevel] || [];

    // Return structured data with appropriate values
    res.status(200).json({
      status: 'success',
      data: {
        flatType,
        homeId,
        month: month || docId.split('_')[1], // Extract month from docId if not provided
        year: year || docId.split('_')[0],   // Extract year from docId if not provided
        electricityConsumption: consumption,
        co2Emissions: parseFloat(co2Emissions.toFixed(2)),
        treesNeeded: treesNeeded,
        consumptionLevel,
        isWithinRange,
        recommendedTips,
        rangeInfo: {
          min: flatTypeRange.min,
          max: flatTypeRange.max,
          actual: consumption
        }
      }
    });
  } catch (error) {
    console.error('Error fetching carbon footprint:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching carbon footprint data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Export both functions
export default { calculateCarbon, getHomeCarbonFootprint };