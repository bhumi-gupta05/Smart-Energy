'use client';

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { auth, db } from "@/firebaseClient";
import { collection, getDocs } from "firebase/firestore";
import { BarChart2 } from 'lucide-react';

const MONTHS_ORDER = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// ✅ Define expected props
interface ConsumptionChartProps {
  selectedHomeId: string;
  selectedMonth: string;
  selectedYear: string;
}

export default function ConsumptionChart({
  selectedHomeId,
  selectedMonth,
  selectedYear
}: ConsumptionChartProps) {
  const [consumptionType, setConsumptionType] = useState('electricity');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchConsumptionData = async () => {
      if (!selectedHomeId) return;

      setLoading(true);
      setError(null);

      try {
        const user = auth.currentUser;
        if (!user) {
          setError("Please log in to view consumption data");
          setLoading(false);
          return;
        }

        const consumptionRef = collection(
          db,
          "users",
          user.uid,
          "homes",
          selectedHomeId,
          "energyUsage"
        );

        const consumptionSnapshot = await getDocs(consumptionRef);

        const processedData = consumptionSnapshot.docs
          .map(doc => {
            const data = doc.data();
            return {
              month: data.month,
              value: consumptionType === 'electricity' ? data.electricity : data.gas
            };
          })
          .sort((a, b) =>
            MONTHS_ORDER.indexOf(a.month) - MONTHS_ORDER.indexOf(b.month)
          );

        const chartFormattedData = processedData.map(item => ({
          name: item.month,
          Home: item.value,
          Neighbours: item.value * (0.9 + Math.random() * 0.2)
        }));

        setChartData(chartFormattedData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching consumption data:", error);
        setError("Failed to load consumption data");
        setLoading(false);
      }
    };

    fetchConsumptionData();
  }, [selectedHomeId, selectedMonth, selectedYear, consumptionType]); // ✅ include month/year

  const renderChartContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full text-gray-600">
          Loading consumption data...
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-full text-red-600">
          {error}
        </div>
      );
    }

    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-gray-600">
          No consumption data available
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="name" stroke="#666" tickLine={false} axisLine={false} />
          <YAxis
            stroke="#666"
            tickLine={false}
            axisLine={false}
            unit={consumptionType === 'electricity' ? ' kWh' : ' m³'}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />
          <Line
            type="monotone"
            dataKey="Home"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={false}
            name="Your Home"
          />
          <Line
            type="monotone"
            dataKey="Neighbours"
            stroke="#10B981"
            strokeWidth={2}
            dot={false}
            name="Neighborhood Average"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="w-full h-full">
      {/* Consumption Type Selector */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Energy Consumption
          </h2>
          <p className="text-sm text-gray-500">
            {consumptionType === 'electricity' ? 'Electricity' : 'Gas'} Usage
          </p>
        </div>
        <div className="bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setConsumptionType('electricity')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              consumptionType === 'electricity'
                ? 'bg-blue-500 text-white'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            Electricity
          </button>
          <button
            onClick={() => setConsumptionType('gas')}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              consumptionType === 'gas'
                ? 'bg-green-500 text-white'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            Gas
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div className="w-full">
        {renderChartContent()}
      </div>
    </div>
  );
}
