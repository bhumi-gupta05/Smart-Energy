"use client";

import { useState, useEffect } from "react";
import { BoltIcon } from "@heroicons/react/24/outline";
import { FaGasPump } from "react-icons/fa";
import { auth, db } from "@/firebaseClient";
import { doc, getDoc } from "firebase/firestore";

// Constants for rates (could be moved to config file)
const ELECTRICITY_RATE = 0.25; // $ per kWh
const GAS_RATE = 0.18; // $ per m³

interface EnergySummaryProps {
  selectedHomeId: string;
  selectedMonth: string;
  selectedYear: string;
}

interface EnergyData {
  electricity: number;
  gas: number;
}

export default function EnergySummary({
  selectedHomeId,
  selectedMonth,
  selectedYear
}: EnergySummaryProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [energyData, setEnergyData] = useState<EnergyData>({
    electricity: 0,
    gas: 0
  });
  const [goalData, setGoalData] = useState<EnergyData | null>(null);
  const [residenceName, setResidenceName] = useState<string>("");

  const electricityCost = energyData.electricity * ELECTRICITY_RATE;
  const gasCost = energyData.gas * GAS_RATE;
  const totalCost = electricityCost + gasCost;
  const hasMissingProps = !selectedHomeId || !selectedMonth || !selectedYear;

  useEffect(() => {
    if (hasMissingProps) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const user = auth.currentUser;
        if (!user) throw new Error("User not authenticated");

        const homeDocRef = doc(db, "users", user.uid, "homes", selectedHomeId);
        const homeSnapshot = await getDoc(homeDocRef);

        if (!homeSnapshot.exists()) {
          throw new Error(`Home not found: ${selectedHomeId}`);
        }

        const homeData = homeSnapshot.data();
        setResidenceName(homeData.residence || "Home");

        const documentId = `${selectedYear}_${selectedMonth}`;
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

        if (energySnapshot.exists()) {
          const data = energySnapshot.data();
          setEnergyData({
            electricity: parseFloat(data.electricity || "0"),
            gas: parseFloat(data.gas || "0")
          });
        } else {
          setEnergyData({ electricity: 0, gas: 0 });
        }

        // Fetch goal data
        const goalsRef = doc(
          db,
          "users",
          user.uid,
          "homes",
          selectedHomeId,
          "goals",
          "energyGoals"
        );
        const goalSnapshot = await getDoc(goalsRef);

        if (goalSnapshot.exists()) {
          const goalData = goalSnapshot.data();
          setGoalData({
            electricity: parseFloat(goalData.electricityGoal || "0"),
            gas: parseFloat(goalData.gasGoal || "0")
          });
        } else {
          setGoalData(null); // No goals set
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err instanceof Error ? err.message : "Unknown error occurred");
        setEnergyData({ electricity: 0, gas: 0 });
        setGoalData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedHomeId, selectedMonth, selectedYear, hasMissingProps]);

  if (loading) {
    return (
      <div className="bg-white p-4 rounded-lg border border-gray-200 h-full flex flex-col items-center justify-center">
        <div className="animate-pulse space-y-3 w-full">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        </div>
        <p className="text-sm text-gray-500 mt-4">Loading energy data...</p>
      </div>
    );
  }

  if (hasMissingProps) {
    return (
      <div className="bg-white p-4 rounded-lg border border-gray-200 h-full flex flex-col items-center justify-center">
        <div className="text-center space-y-2">
          <h3 className="font-medium text-gray-700">Incomplete Selection</h3>
          <p className="text-sm text-gray-500">
            Please select a home, month, and year to view energy data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full space-y-4">
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded">
          <p className="text-sm font-medium">{error}</p>
          <p className="text-xs mt-1">Showing placeholder data</p>
        </div>
      )}

      <h2 className="text-lg font-bold text-gray-900">Usage Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Electricity Panel */}
        <div className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center mb-3">
            <BoltIcon className="w-6 h-6 text-yellow-500 mr-2" />
            <h3 className="font-bold text-gray-900">Electricity</h3>
          </div>

          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span className="text-gray-600">Usage:</span>
              <span className="font-medium text-gray-900">
                {energyData.electricity.toFixed(1)} kWh
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Cost:</span>
              <span className="font-medium text-green-600">
                ${electricityCost.toFixed(2)}
              </span>
            </li>
            {goalData && (
              <li className="flex justify-between">
                <span className="text-gray-600">Goal:</span>
                <span
                  className={`font-medium ${
                    energyData.electricity <= goalData.electricity
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {goalData.electricity.toFixed(1)} kWh →{" "}
                  {energyData.electricity <= goalData.electricity
                    ? "✅ Met"
                    : "⚠️ Exceeded"}
                </span>
              </li>
            )}
          </ul>
        </div>

        {/* Gas Panel */}
        <div className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center mb-3">
            <FaGasPump className="w-5 h-5 text-blue-500 mr-2" />
            <h3 className="font-bold text-gray-900">Gas</h3>
          </div>

          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span className="text-gray-600">Usage:</span>
              <span className="font-medium text-gray-900">
                {energyData.gas.toFixed(1)} m³
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Cost:</span>
              <span className="font-medium text-green-600">
                ${gasCost.toFixed(2)}
              </span>
            </li>
            {goalData && (
              <li className="flex justify-between">
                <span className="text-gray-600">Goal:</span>
                <span
                  className={`font-medium ${
                    energyData.gas <= goalData.gas
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {goalData.gas.toFixed(1)} m³ →{" "}
                  {energyData.gas <= goalData.gas ? "✅ Met" : "⚠️ Exceeded"}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex justify-between items-center">
          <span className="font-bold text-gray-700">Total Estimated Cost:</span>
          <span className="text-xl font-bold text-green-600">
            ${totalCost.toFixed(2)}
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          For {residenceName} in {selectedMonth} {selectedYear}
        </p>
      </div>
    </div>
  );
}
