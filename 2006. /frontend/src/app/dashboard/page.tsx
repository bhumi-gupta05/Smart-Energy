"use client";

import { useState, useEffect } from "react";
import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from "@/components/Sidebar";
import UserProfile from "@/components/UsernameProfile";
import EnergySummary from "@/app/dashboard/components/EnergySummary";
import ComparisonDisplay from "@/app/dashboard/components/ComparisonDisplay";
import GasComparisonDisplay from "@/app/dashboard/components/GasComparisonDisplay";
import ConsumptionChart from "@/app/dashboard/components/ConsumptionChart";
import CarbonFootprint from "@/app/dashboard/components/CarbonFootprint";
import { auth, db } from "@/firebaseClient";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { FaBolt, FaFire } from 'react-icons/fa';

// Import WeatherWidget with dynamic loading to prevent hydration errors
const WeatherWidget = dynamic(() => import("@/app/dashboard/components/WeatherWidget"), {
  loading: () => (
    <div className="h-full w-full bg-[#E1F5FE] rounded-lg p-4 animate-pulse">
      <div className="h-6 bg-blue-200 rounded w-3/4 mb-4"></div>
      <div className="h-10 bg-blue-200 rounded w-1/2 mb-4"></div>
      <div className="flex justify-center">
        <div className="h-20 w-20 bg-blue-200 rounded-full"></div>
      </div>
    </div>
  ),
  ssr: false
});

export default function HomePage() {
  const [homes, setHomes] = useState<{
    id: string;
    name: string;
    region: string;
    flatType: string;
  }[]>([]);
  const [selectedHome, setSelectedHome] = useState<string>("");
  const [firstHomeId, setFirstHomeId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'electricity' | 'gas'>('electricity');

  // Add selectedYear state
  const [selectedYear, setSelectedYear] = useState<string>(() => {
    // Initialize with current year
    return new Date().getFullYear().toString();
  });

  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    // Initialize with current month name
    const currentMonthName = new Date().toLocaleString('default', { month: 'long' });
    return currentMonthName;
  });

  const [userName, setUserName] = useState<string>("[User]");
  const [loading, setLoading] = useState<boolean>(true);

  // Available years for selection (past, current, future)
  const availableYears = [2024, 2025];

  // Add state for API base URL
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(() => {
    // Default to environment variable if available, otherwise use localhost
    return process.env.NEXT_PUBLIC_API_URL || '';
  });

  const allMonths = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  // Set up API interceptor to prepend base URL to fetch requests
  useEffect(() => {
    // Override fetch to add the base URL if needed
    const originalFetch = window.fetch;
    window.fetch = function(url, options) {
      // If the URL starts with /carbon, /energy, etc., prepend the API base URL
      if (typeof url === 'string' &&
        (url.startsWith('/carbon') ||
          url.startsWith('/energy') ||
          url.startsWith('/weather') ||
          url.startsWith('/gas-consumption'))) {
        url = apiBaseUrl + url;
      }
      return originalFetch.call(this, url, options);
    };

    // Clean up
    return () => {
      window.fetch = originalFetch;
    };
  }, [apiBaseUrl]);

  // Fetch user data and homes from Firebase
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          console.log("No user is logged in");
          setLoading(false);
          return;
        }

        // Get user's name
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setUserName(userDoc.data()?.firstName || user.displayName || "[User]");
        }

        // Get homes
        const homesCollectionRef = collection(db, "users", user.uid, "homes");
        const homesSnapshot = await getDocs(homesCollectionRef);

        const homesData = [];
        homesSnapshot.forEach((doc) => {
          const data = doc.data();
          homesData.push({
            id: doc.id,
            name: data.residence || `Home ${homesData.length + 1}`,
            region: data.planningArea || data.region || "Singapore",
            flatType: data.flatType || "4-room"
          });
        });

        setHomes(homesData);

        // If no homes from Firebase, use default homes
        if (homesData.length === 0) {
          const defaultHomes = [
            { id: "home1", name: "Home 1", region: "Jurong", flatType: "4-room" },
            { id: "home2", name: "Home 2", region: "Bedok", flatType: "3-room" },
            { id: "home3", name: "Home 3", region: "Toa Payoh", flatType: "5-room and Executive" }
          ];
          setHomes(defaultHomes);
          setSelectedHome(defaultHomes[0].id);
          setFirstHomeId(defaultHomes[0].id);
        } else {
          // Set default selected home and first home
          const firstHome = homesData[0];
          setSelectedHome(firstHome.id);
          setFirstHomeId(firstHome.id);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching user data:", error);
        // Fallback to default homes
        const defaultHomes = [
          { id: "home1", name: "Home 1", region: "Jurong", flatType: "4-room" },
          { id: "home2", name: "Home 2", region: "Bedok", flatType: "3-room" },
          { id: "home3", name: "Home 3", region: "Toa Payoh", flatType: "5-room and Executive" }
        ];
        setHomes(defaultHomes);
        setSelectedHome(defaultHomes[0].id);
        setFirstHomeId(defaultHomes[0].id);
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-6 md:p-10 space-y-6 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-gray-800">
            Welcome {userName}, Here&#39;s your consumption summary
          </h1>
          <UserProfile />
        </div>

        {/* Dropdown Selectors (Styled) */}
        <div className="flex flex-wrap items-center gap-6">
          {/* Home Dropdown */}
          <div className="inline-flex items-center bg-[#f6efe4] border-3 rounded-xl px-4 py-2 text-lg font-bold relative w-fit">
            <select
              value={selectedHome}
              onChange={(e) => setSelectedHome(e.target.value)}
              className="bg-transparent appearance-none focus:outline-none pr-6 cursor-pointer text-gray-800"
              disabled={loading}
            >
              {homes.map((home) => (
                <option key={home.id} value={home.id}>
                  {home.name}
                </option>
              ))}
            </select>
            {/* Dropdown Arrow */}
            <svg
              className="w-5 h-5 absolute right-2 pointer-events-none"
              fill="none"
              stroke="black"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Year Dropdown */}
          <div className="inline-flex items-center bg-[#f3e6fa] border-3 rounded-xl px-4 py-2 text-lg font-bold relative w-fit">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent appearance-none focus:outline-none pr-6 cursor-pointer text-gray-800"
              disabled={loading}
            >
              {availableYears.map((year) => (
                <option key={year} value={year.toString()}>
                  {year}
                </option>
              ))}
            </select>
            {/* Dropdown Arrow */}
            <svg
              className="w-5 h-5 absolute right-2 pointer-events-none"
              fill="none"
              stroke="black"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Month Dropdown */}
          <div className="inline-flex items-center bg-[#e6f4fa] border-3 rounded-xl px-4 py-2 text-lg font-bold relative w-fit">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent appearance-none focus:outline-none pr-6 cursor-pointer text-gray-800"
              disabled={loading}
            >
              {allMonths.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
            {/* Dropdown Arrow */}
            <svg
              className="w-5 h-5 absolute right-2 pointer-events-none"
              fill="none"
              stroke="black"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* 3-column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: EnergySummary + CarbonFootprint */}
          <div className="flex flex-col gap-6">
            <div className="h-full w-full bg-white rounded-lg shadow p-4">
              <EnergySummary
                selectedHomeId={selectedHome}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            </div>
            <div className="h-full w-full bg-white rounded-lg shadow p-4">
              <CarbonFootprint
                selectedHomeId={selectedHome}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            </div>
          </div>

          {/* Column 2: Tabbed Comparison Display */}
          <div className="h-full w-full bg-[#FFF4E1] rounded-lg overflow-y-auto">
            {/* Tabs - Fixed with explicit text colors */}
            <div className="flex border-b">
              <button
                className={`
                  flex items-center justify-center gap-2 px-4 py-2 w-1/2 
                  ${activeTab === 'electricity' ? 'bg-amber-100 text-black font-bold' : 'bg-white text-gray-800'}
                  transition-colors duration-200
                `}
                onClick={() => setActiveTab('electricity')}
              >
                <FaBolt className={activeTab === 'electricity' ? 'text-yellow-600' : 'text-gray-500'} />
                Electricity
              </button>
              <button
                className={`
                  flex items-center justify-center gap-2 px-4 py-2 w-1/2 
                  ${activeTab === 'gas' ? 'bg-amber-100 text-black font-bold' : 'bg-white text-gray-800'}
                  transition-colors duration-200
                `}
                onClick={() => setActiveTab('gas')}
              >
                <FaFire className={activeTab === 'gas' ? 'text-red-600' : 'text-gray-500'} />
                Gas
              </button>
            </div>

            {/* Tabbed Content */}
            {activeTab === 'electricity' ? (
              <ComparisonDisplay
                selectedHomeId={selectedHome}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            ) : (
              <GasComparisonDisplay
                selectedHomeId={selectedHome}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            )}
          </div>

          {/* Column 3: WeatherWidget + ConsumptionChart */}
          <div className="flex flex-col gap-6">
            <div className="h-full w-full bg-white rounded-lg shadow p-4">
              <Suspense fallback={<div>Loading weather data...</div>}>
                <WeatherWidget selectedHomeId={selectedHome} />
              </Suspense>
            </div>
            <div className="h-full w-full bg-white rounded-lg shadow p-4">
              <ConsumptionChart
                selectedHomeId={selectedHome}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}