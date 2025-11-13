"use client";
import { useState, useEffect } from "react";
import UserProfile from "@/components/UsernameProfile";
import Sidebar from "@/components/Sidebar";
import { auth, db } from "@/firebaseClient";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where
} from "firebase/firestore";

const allMonths = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function AddConsumption() {
  const [homes, setHomes] = useState([]);
  const [form, setForm] = useState({
    homeId: "",
    month: "",
    electricity: "",
    gas: "",
  });

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch user's homes from Firebase
  useEffect(() => {
    const fetchUserHomes = async () => {
      try {
        const user = auth.currentUser;
        // Reference to user's homes collection
        const homesCollectionRef = collection(db, "users", user.uid, "homes");
        const homesSnapshot = await getDocs(homesCollectionRef);

        const homesData = homesSnapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().residence || `Home ${doc.id}`
        }));

        setHomes(homesData);
      } catch (error) {
        console.error("Error fetching homes:", error);
        setErrorMessage("Failed to load homes. Please try again.");
      }
    };

    fetchUserHomes();
  }, []);

  const handleInputChange = (field, value) => {
    setForm({ ...form, [field]: value });
    setErrorMessage("");
  };

  const selectHome = (homeId) => {
    handleInputChange("homeId", homeId);
    setDropdownOpen(false);
  };

  const selectMonth = (month) => {
    handleInputChange("month", month);
    setMonthDropdownOpen(false);
  };

  const validateInputs = () => {
    if (!form.homeId || !form.month || !form.electricity || !form.gas) {
      setErrorMessage("⚠️ All fields must be filled.");
      return false;
    }
    if (isNaN(Number(form.electricity)) || Number(form.electricity) < 0) {
      setErrorMessage("⚠️ Electricity must be a valid number.");
      return false;
    }
    if (isNaN(Number(form.gas)) || Number(form.gas) < 0) {
      setErrorMessage("⚠️ Gas must be a valid number.");
      return false;
    }
    return true;
  };

  const submitData = async () => {
    if (!validateInputs()) return;

    const user = auth.currentUser;
    setLoading(true);
    try {
      // Create a reference to the specific home's energy usage collection
      const energyUsageRef = doc(
        db,
        "users",
        user.uid,
        "homes",
        form.homeId,
        "energyUsage",
        `${new Date().getFullYear()}_${form.month}`
      );

      // Check if entry for this month already exists
      const existingEntryQuery = query(
        collection(
          db,
          "users",
          user.uid,
          "homes",
          form.homeId,
          "energyUsage"
        ),
        where("month", "==", form.month)
      );
      const existingEntriesSnapshot = await getDocs(existingEntryQuery);

      if (!existingEntriesSnapshot.empty) {
        // If entry exists, ask for confirmation to overwrite
        const confirmOverwrite = window.confirm(
          `An entry for ${form.month} already exists. Do you want to overwrite it?`
        );

        if (!confirmOverwrite) {
          setLoading(false);
          return;
        }

        // Delete existing entries for this month
        for (const existingEntry of existingEntriesSnapshot.docs) {
          await deleteDoc(existingEntry.ref);
        }
      }

      // Save the new entry
      await setDoc(energyUsageRef, {
        month: form.month,
        electricity: Number(form.electricity),
        gas: Number(form.gas),
        timestamp: new Date()
      });

      setSuccessMessage("✅ Energy data submitted successfully!");
      setForm({ homeId: "", month: "", electricity: "", gas: "" });
      window.scrollTo(0, 0);
    } catch (error) {
      console.error("Error submitting data:", error);
      setErrorMessage("⚠️ Failed to submit data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownOpen && !event.target.closest('.home-dropdown')) {
        setDropdownOpen(false);
      }
      if (monthDropdownOpen && !event.target.closest('.month-dropdown')) {
        setMonthDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen, monthDropdownOpen]);

  const getSelectedHomeName = () => {
    const selected = homes.find(home => home.id === form.homeId);
    return selected ? selected.name : "Select a home";
  };

  return (
    <div className="flex min-h-screen bg-emerald-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-6 md:p-10 space-y-6">
        {/* Header Bar */}
        <div className="flex justify-between items-center mb-6">
        <h1 className="text-7xl font-bold text-black">Manage Energy</h1>
        <UserProfile />
        </div>
  

        {/* Content Card */}
        <div className="bg-white p-8 rounded-xl shadow-md">
          <div className="flex items-center mb-8">
            <h2 className="text-4xl font-bold text-black">Add Energy Consumption</h2>
          </div>

          {/* Messages */}
          {successMessage && (
            <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6">
              <span className="font-medium">{successMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6">
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {/* Home Selection */}
            <div>
              <label className="block text-xl font-medium text-gray-700 mb-3">
                Select Home
              </label>
              <div className="relative home-dropdown">
                <button
                  type="button"
                  className="w-full bg-white border border-gray-300 rounded-lg p-4 text-left flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-green-500"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  <span className={`block truncate ${!form.homeId ? 'text-gray-400' : 'text-gray-900'}`}>
                    {getSelectedHomeName()}
                  </span>
                  <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto">
                    <div className="py-1">
                      <div className="block w-full text-left px-4 py-3 bg-blue-600 text-white font-medium">
                        Select a home
                      </div>
                      {homes.map((home) => (
                        <button
                          key={home.id}
                          className="block w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100"
                          onClick={() => selectHome(home.id)}
                        >
                          {home.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Month Selection */}
            <div>
              <label className="block text-xl font-medium text-gray-700 mb-3">
                Month
              </label>
              <div className="relative month-dropdown">
                <button
                  type="button"
                  className="w-full bg-white border border-gray-300 rounded-lg p-4 text-left flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-green-500"
                  onClick={() => setMonthDropdownOpen(!monthDropdownOpen)}
                >
                  <span className={`block truncate ${!form.month ? 'text-gray-400' : 'text-gray-900'}`}>
                    {form.month || "Select a Month"}
                  </span>
                  <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {monthDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto">
                    <div className="py-1">
                      <div className="block w-full text-left px-4 py-3 bg-blue-600 text-white font-medium">
                        Select a Month
                      </div>
                      {allMonths.map((month) => (
                        <button
                          key={month}
                          className="block w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100"
                          onClick={() => selectMonth(month)}
                        >
                          {month}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Electricity Input */}
            <div>
              <label className="flex items-center text-xl font-medium text-gray-700 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Electricity (kWh)
              </label>
              <input
                type="number"
                value={form.electricity}
                onChange={(e) => handleInputChange("electricity", e.target.value)}
                placeholder="Enter electricity usage"
                className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
              />
            </div>

            {/* Gas Input */}
            <div>
              <label className="flex items-center text-xl font-medium text-gray-700 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                </svg>
                Gas (m³/month)
              </label>
              <input
                type="number"
                value={form.gas}
                onChange={(e) => handleInputChange("gas", e.target.value)}
                placeholder="Enter gas usage"
                className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 mt-10">
            <button
              onClick={() => setForm({ homeId: "", month: "", electricity: "", gas: "" })}
              className="bg-gray-200 text-gray-800 px-8 py-4 rounded-lg font-semibold text-lg"
            >
              Cancel
            </button>
            <button
              onClick={submitData}
              disabled={loading}
              className="bg-green-700 hover:bg-green-600 text-white px-10 py-4 rounded-lg font-semibold text-lg"
            >
              {loading ? "Processing..." : "Add Consumption"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
