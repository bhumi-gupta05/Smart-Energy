'use client';

import { useState, useEffect } from 'react';
import { FaTree, FaArrowLeft} from 'react-icons/fa';
import { InformationCircleIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, db } from '@/firebaseClient';
import { doc, getDoc } from 'firebase/firestore';

// Constants
const EMISSION_FACTOR = 0.412;
const TREE_CO2_ABSORPTION = 1.75;

// Energy saving tips
const ENERGY_SAVING_TIPS = {
  high: [
    'Switch to energy-efficient appliances like LED lighting and low-energy air conditioners.',
    'Turn off devices when not in use to reduce standby power consumption.',
    'Consider installing solar panels to reduce reliance on non-renewable energy.',
    'Use smart power strips to easily manage and reduce energy usage.',
  ],
  moderate: [
    'Unplug electronics when not in use to eliminate "phantom" energy use.',
    'Keep your air conditioning at 25°C, which is both comfortable and energy-efficient.',
    'Use ceiling fans instead of air conditioning when possible.',
    'Clean or replace air conditioner filters regularly for better efficiency.',
  ],
  low: [
    'Great job! Continue your energy-efficient practices.',
    'Consider sharing your energy-saving techniques with neighbors.',
    'Track your monthly consumption to maintain low usage.',
    'Look into carbon offset programs to become carbon negative.',
  ]
};

// Dwelling type ranges
const FLAT_TYPES = {
  '1-room / 2-room': { min: 170, max: 230 },
  '3-room': { min: 250, max: 300 },
  '4-room': { min: 350, max: 400 },
  '5-room and Executive': { min: 400, max: 500 },
  'Private Apartments and Condominiums': { min: 500, max: 800 },
  'Landed Properties': { min: 800, max: 1400 },
};

interface CarbonFootprintProps {
  selectedHomeId: string;
  selectedMonth: string;
  selectedYear: string;
}

export default function CarbonFootprint({
                                          selectedHomeId,
                                          selectedMonth,
                                          selectedYear,
                                        }: CarbonFootprintProps) {
  // State for component
  const [showModal, setShowModal] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculation states
  const [dwellingType, setDwellingType] = useState('');
  const [residenceName, setResidenceName] = useState('');
  const [electricityConsumption, setElectricityConsumption] = useState(0);
  const [co2Emissions, setCo2Emissions] = useState(0);
  const [treesNeeded, setTreesNeeded] = useState(0);
  const [isWithinRange, setIsWithinRange] = useState(true);
  const [recommendedTips, setRecommendedTips] = useState<string[]>([]);
  const [consumptionLevel, setConsumptionLevel] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [rangeInfo, setRangeInfo] = useState({
    min: 0,
    max: 0,
    actual: 0
  });

  // Check if we have all required props
  const hasMissingProps = !selectedHomeId || !selectedMonth || !selectedYear;

  // Fetch carbon footprint data directly from Firestore
  useEffect(() => {
    // If any prop is missing, don't show an error, just don't attempt to fetch
    if (hasMissingProps) {
      setError(null); // Clear any existing errors
      setLoading(false);
      return; // Early return to avoid the fetch attempt
    }

    const fetchDirectFromFirestore = async () => {
      try {
        // Format document ID
        const documentId = `${selectedYear}_${selectedMonth}`;
        console.log(`Looking for document: ${documentId} for home: ${selectedHomeId}`);

        // Get current user
        const user = auth.currentUser;
        if (!user) {
          throw new Error('User not authenticated');
        }

        // First, get home details to determine the correct flat type
        const homeDocRef = doc(
          db,
          "users",
          user.uid,
          "homes",
          selectedHomeId
        );

        const homeSnapshot = await getDoc(homeDocRef);

        if (!homeSnapshot.exists()) {
          throw new Error(`Home not found: ${selectedHomeId}`);
        }

        // Extract home data
        const homeData = homeSnapshot.data();
        const flatType = homeData.dwellingType || homeData.flatType || '4-room';
        const residence = homeData.residence || 'Home';

        console.log(`Home data loaded for ${residence} with flat type: ${flatType}`);

        setDwellingType(flatType);
        setResidenceName(residence);

        // Now get energy usage data for this month/year
        const energyDocRef = doc(
          db,
          "users",
          user.uid,
          "homes",
          selectedHomeId,
          "energyUsage",
          documentId
        );

        const energySnapshot = await getDoc(energyDocRef);

        console.log("Energy document exists:", energySnapshot.exists());

        // If energy data exists, extract electricity consumption
        if (energySnapshot.exists()) {
          const energyData = energySnapshot.data();
          const consumption = parseFloat(energyData.electricity || '0');

          console.log(`Energy consumption: ${consumption} kWh`);

          // Calculate derived values
          const co2Emissions = consumption * EMISSION_FACTOR;
          const treesNeeded = Math.ceil(co2Emissions / TREE_CO2_ABSORPTION);

          // Get the correct range for the flat type
          const range = FLAT_TYPES[flatType] || { min: 350, max: 400 };
          console.log(`Range for ${flatType}: ${range.min} - ${range.max} kWh`);

          // FIXED: Correctly check if consumption is within range
          const isWithinRange = consumption >= range.min && consumption <= range.max;
          console.log(`Is within range: ${isWithinRange}`);

          // Set consumption level
          let level = 'low' as 'low' | 'moderate' | 'high';
          if (consumption > range.max) {
            level = 'high';
          } else if (consumption > ((range.min + range.max) / 2)) {
            level = 'moderate';
          } else if (consumption >= range.min) {
            level = 'low';
          } else {
            level = 'low'; // Below minimum - still considered low
          }

          console.log(`Consumption level: ${level}`);

          // Update state
          setElectricityConsumption(consumption);
          setCo2Emissions(co2Emissions);
          setTreesNeeded(treesNeeded);
          setIsWithinRange(isWithinRange);
          setConsumptionLevel(level);
          setRecommendedTips(ENERGY_SAVING_TIPS[level]);
          setRangeInfo({
            min: range.min,
            max: range.max,
            actual: consumption
          });
        } else {
          console.log(`No energy data found for ${documentId}`);

          // No energy data for this month/year
          const range = FLAT_TYPES[flatType] || { min: 350, max: 400 };
          setElectricityConsumption(0);
          setCo2Emissions(0);
          setTreesNeeded(0);
          setIsWithinRange(true);
          setConsumptionLevel('low');
          setRecommendedTips(ENERGY_SAVING_TIPS.low);
          setRangeInfo({
            min: range.min,
            max: range.max,
            actual: 0
          });
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching from Firestore:', err);
        setError(err instanceof Error ? err.message : 'Unknown error occurred');

        // Set fallback data
        setDwellingType('4-room');
        setResidenceName('Home');
        setElectricityConsumption(380);
        setCo2Emissions((380 * EMISSION_FACTOR));
        setTreesNeeded(Math.ceil(380 * EMISSION_FACTOR / TREE_CO2_ABSORPTION));
        setIsWithinRange(true);
        setConsumptionLevel('moderate');
        setRecommendedTips(ENERGY_SAVING_TIPS.moderate);
        setRangeInfo({ min: 350, max: 400, actual: 380 });

        setLoading(false);
      }
    };

    // Call the direct Firestore function
    fetchDirectFromFirestore();
  }, [selectedHomeId, selectedMonth, selectedYear, hasMissingProps]);

  // Loading state
  if (loading) {
    return (
      <div className="bg-gradient-to-br from-[#f0fdf4] to-[#d9f99d] p-4 rounded-lg border border-green-200 h-full flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-4 bg-green-200 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-8 bg-green-200 rounded w-1/2 mx-auto mb-4"></div>
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-green-200 rounded-full"></div>
          </div>
          <div className="h-4 bg-green-200 rounded w-1/2 mx-auto mt-4"></div>
        </div>
        <p className="mt-4">Loading carbon footprint data...</p>
      </div>
    );
  }

  // Message for missing selection
  if (hasMissingProps) {
    return (
      <div className="bg-gradient-to-br from-[#f0fdf4] to-[#d9f99d] p-4 rounded-lg border border-green-200 h-full flex flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-gray-700 mb-2">
            Please select a home, month, and year to view carbon footprint data.
          </p>
        </div>
      </div>
    );
  }

  // Render main component
  return (
    <>
      {/* Dashboard Widget */}
      <div className="relative bg-gradient-to-br from-[#f0fdf4] to-[#d9f99d] p-4 rounded-lg border border-green-200 hover:shadow-lg transition-transform duration-300 ease-in-out h-full">
        {/* Error Banner if exists */}
        {error && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-2 mb-4 text-sm rounded">
            <p>{error}</p>
          </div>
        )}

        {/* Tips Button */}
        <div className="absolute top-3 right-3">
          <button
            onClick={() => setShowTips(!showTips)}
            className="text-gray-600 hover:text-black focus:outline-none"
          >
            <InformationCircleIcon className="w-5 h-5" />
          </button>

          {showTips && (
            <div className="absolute top-8 right-0 w-80 bg-[#fffbea] text-black p-4 border border-gray-300 rounded shadow-lg z-10">
              <h4 className="font-bold text-base text-green-800 mb-2">
                🌍 Carbon Footprint Insights
              </h4>
              <div className="space-y-2">
                {recommendedTips.map((tip, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2 bg-[#e6f3e6] p-2 rounded-md shadow text-sm"
                  >
                    <span className="text-lg">🌱</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <h2 className="text-lg font-bold text-green-800 mb-3">🌿 Carbon Footprint</h2>

        {/* Summary */}
        <div className="text-sm text-gray-800 mb-3">
          <p>Home: <strong>{residenceName}</strong></p>
          <p>Month: <strong>{selectedMonth} {selectedYear}</strong></p>
          <p>Dwelling Type: <strong>{dwellingType}</strong></p>
          <p>Electricity Consumption: <strong>{electricityConsumption} kWh</strong></p>
          <p>CO<sub>2</sub> Emissions: <strong>{co2Emissions.toFixed(2)} kg</strong></p>
        </div>

        {/* Trees Visualization */}
        <div className="flex gap-1 mt-3 mb-3">
          <AnimatePresence>
            {[...Array(Math.min(5, treesNeeded))].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <FaTree className="text-green-600 text-lg" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Status Message */}
        {isWithinRange ? (
          <p className="text-green-600 text-sm font-semibold mb-2">
            🎉 Great job! Your energy consumption is within the typical range for your {dwellingType} flat.
            Keep up the good work in reducing your carbon footprint!
          </p>
        ) : (
          <>
            <p className="text-yellow-600 text-sm font-semibold mb-2">
              Your energy consumption is {electricityConsumption < rangeInfo.min ? "lower" : "higher"} than the typical range for your {dwellingType} flat.
            </p>
            {electricityConsumption > rangeInfo.max && (
              <p className="text-sm mb-2">
                <strong>Trees needed to offset:</strong> {treesNeeded} trees
              </p>
            )}
          </>
        )}

        {/* Full Report Button */}
        <div className="mt-4 text-right">
          <button
            onClick={() => setShowModal(true)}
            className="text-sm bg-green-600 text-white py-1 px-3 rounded-md hover:bg-green-700 transition-colors"
          >
            See Full Report
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-transparent">
        <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-lg border overflow-hidden">
            {/* Header */}
            <div className="bg-green-800 text-white p-4">
              <h3 className="text-xl font-bold">Carbon Footprint Results</h3>
            </div>

            {/* Content */}
            <div className="p-6 text-gray-800">
              <p className="mb-2"><strong>Home:</strong> {residenceName}</p>
              <p className="mb-2"><strong>Dwelling type:</strong> {dwellingType}</p>
              <p className="mb-2"><strong>Month/Year:</strong> {selectedMonth} {selectedYear}</p>
              <p className="mb-2"><strong>Your electricity consumption:</strong> {electricityConsumption} kWh</p>
              <p className="mb-2"><strong>CO<sub>2</sub> emissions:</strong> {co2Emissions.toFixed(2)} kg</p>

              {/* Range information */}
              <p className="mb-2"><strong>Typical range for {dwellingType}:</strong> {rangeInfo.min} - {rangeInfo.max} kWh</p>

              {isWithinRange ? (
                <p className="text-green-600 my-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  🎉 Great job! Your energy consumption is within the typical range for your {dwellingType} flat.
                  Keep up the good work in reducing your carbon footprint!
                </p>
              ) : (
                <>
                  <p className="text-yellow-600 my-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    Your energy consumption is {electricityConsumption < rangeInfo.min ? "lower" : "higher"} than the typical range for your {dwellingType} flat.
                  </p>
                  {electricityConsumption > rangeInfo.max && (
                    <p className="mb-4"><strong>Trees needed to offset:</strong> {treesNeeded} trees</p>
                  )}
                </>
              )}

              {/* Energy Advice */}
              <div className="mt-4">
                <h4 className="font-bold text-green-700 mb-2">💡 Smart Energy-Saving Advice:</h4>
                <ul className="list-disc ml-6 text-gray-700 space-y-1">
                  {recommendedTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              {/* Impact of Inaction - Only shown for high consumption */}
              {!isWithinRange && consumptionLevel === 'high' && (
                <div className="mt-4">
                  <h4 className="font-bold text-yellow-700 mb-2">⚠️ The Impact of Inaction:</h4>
                  <ul className="list-disc ml-6 text-gray-700 space-y-1">
                    <li>You will continue emitting excess CO<sub>2</sub>, contributing to climate change.</li>
                    <li>Your electricity bills will remain high due to inefficient energy usage.</li>
                  </ul>
                </div>
              )}

              {/* Close Button */}
              <div className="mt-6 text-center">
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors flex items-center gap-2 mx-auto"
                >
                  <FaArrowLeft className="w-4 h-4" /> Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}