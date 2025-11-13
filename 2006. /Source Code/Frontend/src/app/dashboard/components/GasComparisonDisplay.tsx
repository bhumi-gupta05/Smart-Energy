'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/firebaseClient';
import { doc, getDoc } from 'firebase/firestore';
import { FaFire } from 'react-icons/fa';

// Constants for month to number conversion
const MONTH_TO_NUMBER = {
  'January': 1, 'February': 2, 'March': 3, 'April': 4,
  'May': 5, 'June': 6, 'July': 7, 'August': 8,
  'September': 9, 'October': 10, 'November': 11, 'December': 12
};

// Refined National averages by dwelling type (m³)
const NATIONAL_AVERAGES = {
  '1-room / 2-room': 37.8,
  '3-room': 55.9,
  '4-room': 68.7,
  '5-room and Executive': 75.5,
  'Landed Properties': 138.6,
  'Private Apartments and Condominiums': 93.4,
};

// Gas saving tips
const GAS_SAVING_TIPS = {
  low: [
    'Your gas consumption is excellent! Continue your sustainable practices.',
    'Consider energy-efficient cooking methods.',
    'Explore ways to further optimize your gas usage.',
    'Share your gas-saving techniques with friends and family.'
  ],
  average: [
    'Your consumption is within the expected range.',
    'Use lids when cooking to retain heat.',
    'Regularly maintain your gas appliances.',
    'Consider batch cooking to reduce overall gas usage.'
  ],
  high: [
    'Your gas consumption is higher than recommended.',
    'Review and optimize your cooking practices.',
    'Use pressure cookers to reduce cooking time and gas consumption.',
    'Ensure proper maintenance of gas appliances.',
    'Consider energy-efficient alternatives when possible.'
  ]
};

// Configuration for the JSON bin API
const API_CONFIG = {
  GAS_BIN_ID: '67e574fe8561e97a50f40bac',
  GAS_API_KEY: '$2a$10$kHKp03H1O5xv2qw0PUOQqOrEOyxoPpRe47GWaxaH1lIVvGtTFxwXi',
  GAS_JSONBIN_URL: 'https://api.jsonbin.io/v3/b/67e574fe8561e97a50f40bac/latest'
};

interface GasComparisonDisplayProps {
  selectedHomeId: string;
  selectedMonth: string;
  selectedYear: string;
}

export default function GasComparisonDisplay({
                                               selectedHomeId = "",
                                               selectedMonth = "",
                                               selectedYear = ""
                                             }: GasComparisonDisplayProps) {
  // State variables
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // User data state
  const [userConsumption, setUserConsumption] = useState<number>(0);
  const [dwellingType, setDwellingType] = useState<string>('4-room');
  const [region, setRegion] = useState<string>('Singapore');
  const [residenceName, setResidenceName] = useState<string>('Home');

  // Consumption analysis state
  const [consumptionCategory, setConsumptionCategory] = useState<'low' | 'average' | 'high'>('average');
  const [regionalAverage, setRegionalAverage] = useState<number | null>(null);
  const [nationalAverage, setNationalAverage] = useState<number | null>(null);
  const [regionalPercentDiff, setRegionalPercentDiff] = useState<number>(0);
  const [nationalPercentDiff, setNationalPercentDiff] = useState<number>(0);
  const [feedbackTips, setFeedbackTips] = useState<string[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [carbonSavings, setCarbonSavings] = useState<number>(0);
  const [treeEquivalent, setTreeEquivalent] = useState<number>(0);
  const [estimatedCost, setEstimatedCost] = useState<number>(0);

  // Fetch regional data from JSON bin directly
  const fetchRegionalData = async (dwellingType, region, monthNum) => {
    try {
      console.log(`Fetching regional data for ${dwellingType} in ${region} for month ${monthNum}`);
      const response = await fetch(API_CONFIG.GAS_JSONBIN_URL, {
        method: 'GET',
        headers: {
          'X-Master-Key': API_CONFIG.GAS_API_KEY,
          'X-Bin-Meta': 'false',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Regional data response:", data);

      // Extract regional average based on dwelling type and region
      if (data[dwellingType] && data[dwellingType][region] && data[dwellingType][region][monthNum]) {
        const average = data[dwellingType][region][monthNum];
        console.log(`Found regional average: ${average} m³`);
        setRegionalAverage(average);
        return average;
      } else {
        console.log(`No regional data found for ${dwellingType} in ${region} for month ${monthNum}`);
        setRegionalAverage(null);
        return null;
      }
    } catch (err) {
      console.error('Error fetching regional data:', err);
      setRegionalAverage(null);
      return null;
    }
  };

  // Fetch home details
  useEffect(() => {
    const fetchGasDetails = async () => {
      setError(null);

      // Check if we have the required props
      if (!selectedHomeId || !selectedMonth || !selectedYear) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log(`Fetching gas details for home: ${selectedHomeId}, month: ${selectedMonth}, year: ${selectedYear}`);

        // Get current user
        const user = auth.currentUser;
        if (!user) {
          throw new Error('User not authenticated');
        }

        // Get home details
        const homeDocRef = doc(db, "users", user.uid, "homes", selectedHomeId);
        const homeSnapshot = await getDoc(homeDocRef);

        if (!homeSnapshot.exists()) {
          throw new Error(`Home not found: ${selectedHomeId}`);
        }

        // Extract home data
        const homeData = homeSnapshot.data();
        console.log("Home data:", homeData);

        const flatType = homeData.dwellingType || homeData.flatType || '4-room';
        const homeRegion = homeData.planningArea || homeData.region || 'Singapore';
        const residence = homeData.residence || 'Home';

        // Update state with home details
        setDwellingType(flatType);
        setRegion(homeRegion);
        setResidenceName(residence);

        // Get national average
        const homeNationalAverage = NATIONAL_AVERAGES[flatType] || 68.7;
        setNationalAverage(homeNationalAverage);

        // Convert month name to number for JSON bin lookup
        const monthNum = MONTH_TO_NUMBER[selectedMonth];

        // Fetch regional data first
        const regionalAvg = await fetchRegionalData(flatType, homeRegion, monthNum);

        // Format document ID for energy usage
        const documentId = `${selectedYear}_${selectedMonth}`;
        console.log(`Looking for gas data in energyUsage collection with document ID: ${documentId}`);

        // Get energy usage data - with gas field
        const energyDocRef = doc(
          db,
          "users",
          user.uid,
          "homes",
          selectedHomeId,
          "energyUsage",  // Using energyUsage instead of gasUsage
          documentId
        );

        const energySnapshot = await getDoc(energyDocRef);
        console.log(`Energy document exists: ${energySnapshot.exists()}`);

        // Extract gas consumption
        if (energySnapshot.exists()) {
          const energyData = energySnapshot.data();
          console.log("Energy data found:", energyData);

          // Try to get the gas consumption value
          let consumption = 0;
          if (energyData.gas !== undefined) {
            consumption = parseFloat(energyData.gas);
          }

          // Get estimated cost, if available
          let cost = 0;
          if (energyData.gasEstimatedCost !== undefined) {
            cost = parseFloat(energyData.gasEstimatedCost);
          } else {
            // If no cost field, calculate an estimated cost
            cost = consumption * 0.25; // Simple estimation
          }

          // Handle zero consumption case
          if (consumption === 0) {
            console.log("Zero consumption detected");
            setUserConsumption(0);
            setConsumptionCategory('average');
            setFeedbackTips(GAS_SAVING_TIPS.average);
            setFeedbackMessage('No gas consumption data available for this month.');
            setLoading(false);
            return;
          }

          console.log(`Setting user consumption to: ${consumption} m³`);
          setUserConsumption(consumption);
          setEstimatedCost(cost);

          // IMPROVED COMPARISON LOGIC
          let category: 'low' | 'average' | 'high' = 'average';
          let message = '';

          if (regionalAvg !== null) {
            const regionalDiff = ((consumption - regionalAvg) / regionalAvg) * 100;
            const nationalDiff = ((consumption - homeNationalAverage) / homeNationalAverage) * 100;

            setRegionalPercentDiff(parseFloat(regionalDiff.toFixed(2)));
            setNationalPercentDiff(parseFloat(nationalDiff.toFixed(2)));

            const isRegionalHigh = consumption > regionalAvg;
            const isNationalHigh = consumption > homeNationalAverage;

            console.log(`Gas comparison values - Your consumption: ${consumption}, Regional average: ${regionalAvg}, National average: ${homeNationalAverage}`);
            console.log(`Gas comparison results - Higher than regional: ${isRegionalHigh}, Higher than national: ${isNationalHigh}`);

            // Set category based on comparison with both averages
            if (isRegionalHigh && isNationalHigh) {
              category = 'high';
              message = 'Your consumption is higher than both regional and national averages.';
            } else if (!isRegionalHigh && !isNationalHigh) {
              category = 'low';
              message = 'Great job! Your consumption is lower than both regional and national averages.';

              // Calculate savings
              const avgConsumption = (regionalAvg + homeNationalAverage) / 2;
              const saved = avgConsumption - consumption;
              const carbonSaved = saved * 0.2; // Emission factor
              setCarbonSavings(parseFloat(carbonSaved.toFixed(2)));

              const trees = carbonSaved / 1.5; // Tree CO2 absorption
              setTreeEquivalent(parseFloat(trees.toFixed(2)));
            } else if (isRegionalHigh && !isNationalHigh) {
              // Higher than regional but LOWER than national
              category = 'average';
              message = 'Your consumption is higher than your regional average but lower than the national average.';
            } else if (!isRegionalHigh && isNationalHigh) {
              // LOWER than regional but higher than national
              category = 'average';
              message = 'Your consumption is higher than the national average but lower than your regional average.';
            }
          } else {
            // If regional average is not available, fallback to national comparison
            if (consumption > homeNationalAverage) {
              category = 'high';
              message = 'Your consumption is higher than the national average.';
            } else if (consumption < homeNationalAverage) {
              category = 'low';
              message = 'Great job! Your consumption is lower than the national average.';

              // Calculate savings based on national average only
              const saved = homeNationalAverage - consumption;
              const carbonSaved = saved * 0.2;
              setCarbonSavings(parseFloat(carbonSaved.toFixed(2)));

              const trees = carbonSaved / 1.5;
              setTreeEquivalent(parseFloat(trees.toFixed(2)));
            } else {
              category = 'average';
              message = 'Your consumption is in line with the national average.';
            }
          }

          setConsumptionCategory(category);
          setFeedbackMessage(message);
          setFeedbackTips(GAS_SAVING_TIPS[category]);

        } else {
          console.log(`No energy data found for document ID: ${documentId}`);
          // Set default values
          setUserConsumption(0);
          setConsumptionCategory('average');
          setFeedbackTips(GAS_SAVING_TIPS.average);
          setFeedbackMessage('No gas consumption data available for this month.');
        }

      } catch (err) {
        console.error('Error fetching gas comparison data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error occurred');

        // Set fallback data
        setDwellingType('4-room');
        setRegion('Singapore');
        setResidenceName('Home');
        setUserConsumption(0);
        setNationalAverage(68.7);
        setRegionalAverage(67.5);
        setRegionalPercentDiff(0);
        setNationalPercentDiff(0);
        setConsumptionCategory('average');
        setFeedbackTips(GAS_SAVING_TIPS.average);
        setFeedbackMessage('No gas data available for this month.');
        setCarbonSavings(0);
        setTreeEquivalent(0);
        setEstimatedCost(0);
      } finally {
        setLoading(false);
      }
    };

    fetchGasDetails();
  }, [selectedHomeId, selectedMonth, selectedYear]);

  // Loading state
  if (loading) {
    return (
      <div className="bg-white p-4 rounded-lg w-full shadow-md h-full flex flex-col items-center justify-center">
        <div className="animate-pulse">
          <div className="h-4 bg-amber-200 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-8 bg-amber-200 rounded w-1/2 mx-auto mb-4"></div>
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-amber-200 rounded-full"></div>
          </div>
          <div className="h-4 bg-amber-200 rounded w-1/2 mx-auto mt-4"></div>
        </div>
        <p className="mt-4">Loading gas comparison data...</p>
      </div>
    );
  }

  // Message for missing selection
  if (!selectedHomeId || !selectedMonth || !selectedYear) {
    return (
      <div className="bg-white p-4 rounded-lg w-full shadow-md h-full flex flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-gray-700 mb-2">
            Please select a home, month, and year to view gas comparison data.
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white p-4 rounded-lg w-full shadow-md h-full flex flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">
            Error: {error}
          </p>
          <p className="text-gray-700">
            Please try again later or contact support if the problem persists.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg w-full shadow-md h-full flex flex-col relative">
      {/* Gas Consumption Analysis */}
      <div className="mb-4">
        <h2 className="text-2xl font-bold mb-3 text-gray-800">Gas Consumption Analysis</h2>
        <div className="space-y-3">
          <div className={`
            p-3 rounded-lg flex items-center 
            ${consumptionCategory === 'low' ? 'bg-green-50' :
            consumptionCategory === 'high' ? 'bg-red-50' : 'bg-yellow-50'
          }
          `}>
            <div className={`
              w-6 h-6 rounded-full mr-3 flex-shrink-0
              ${consumptionCategory === 'low' ? 'bg-green-500' :
              consumptionCategory === 'high' ? 'bg-red-500' : 'bg-yellow-500'
            }
            `}></div>
            <div>
              <p className={`font-semibold ${
                consumptionCategory === 'low' ? 'text-green-700' :
                  consumptionCategory === 'high' ? 'text-red-700' : 'text-yellow-700'
              }`}>
                <span className="font-bold">Regional average for {dwellingType} in {region}:</span> {
                regionalAverage ? `${regionalAverage} m³` : 'Data not available'
              }
              </p>
              <p className={`text-sm ${
                consumptionCategory === 'low' ? 'text-green-600' :
                  consumptionCategory === 'high' ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {userConsumption > 0
                  ? `Your usage: ${userConsumption} m³ - ${feedbackMessage}`
                  : `Your usage: 0 m³ - No gas data available for this month.`
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Insights */}
      <div className={`
        p-4 rounded-lg 
        ${consumptionCategory === 'low' ? 'bg-green-50' :
        consumptionCategory === 'high' ? 'bg-red-50' : 'bg-yellow-50'
      }
      `}>
        <h3 className={`
          text-xl font-bold mb-3 
          ${consumptionCategory === 'low' ? 'text-green-800' :
          consumptionCategory === 'high' ? 'text-red-800' : 'text-gray-800'
        }
        `}>
          Gas Saving Insights
        </h3>
        <ul className="list-disc pl-5 space-y-2">
          {feedbackTips.slice(0, 3).map((tip, index) => (
            <li key={index} className={`
              ${consumptionCategory === 'low' ? 'text-green-700' :
              consumptionCategory === 'high' ? 'text-red-700' : 'text-yellow-700'
            }
            `}>{tip}</li>
          ))}
        </ul>
      </div>
      {/* Environmental Impact - Only show for low consumption */}
      {consumptionCategory === 'low' && carbonSavings > 0 && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg">
          <h3 className="text-xl font-bold mb-3 text-green-800">Environmental Impact</h3>
          <div className="space-y-2">
            <p className="text-green-700">
              <span className="font-bold">Carbon saved:</span> {carbonSavings} kg CO₂
            </p>
            <p className="text-green-700">
              <span className="font-bold">Equivalent to:</span> {treeEquivalent} trees absorbing CO₂ for one month
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
//