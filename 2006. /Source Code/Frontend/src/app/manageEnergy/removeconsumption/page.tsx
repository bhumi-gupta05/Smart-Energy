"use client";
import { useState, useEffect } from "react";
import UserProfile from "@/components/UsernameProfile";
import Sidebar from "@/components/Sidebar";
import { auth, db } from "@/firebaseClient";
import {
  collection,
  doc,
  getDocs,
  deleteDoc,
  query
} from "firebase/firestore";

export default function RemoveConsumption() {
  const [homes, setHomes] = useState<Array<{
    id: string,
    name: string,
    consumption: Array<{month: string, electricity: number, gas: number}>
  }>>([]);

  const [selectedHomeId, setSelectedHomeId] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Fetch user's homes and their consumption data
  useEffect(() => {
    const fetchUserHomesAndConsumption = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setErrorMsg("Please log in to manage consumption");
          return;
        }

        // Reference to user's homes collection
        const homesCollectionRef = collection(db, "users", user.uid, "homes");
        const homesSnapshot = await getDocs(homesCollectionRef);

        const homesData = await Promise.all(homesSnapshot.docs.map(async (homeDoc) => {
          // Fetch consumption data for each home
          const consumptionRef = collection(
            db,
            "users",
            user.uid,
            "homes",
            homeDoc.id,
            "energyUsage"
          );
          const consumptionSnapshot = await getDocs(consumptionRef);

          const consumption = consumptionSnapshot.docs.map(consumptionDoc => ({
            month: consumptionDoc.data().month,
            electricity: consumptionDoc.data().electricity,
            gas: consumptionDoc.data().gas
          }));

          return {
            id: homeDoc.id,
            name: homeDoc.data().residence || `Home ${homeDoc.id}`,
            consumption
          };
        }));

        setHomes(homesData);
      } catch (error) {
        console.error("Error fetching homes and consumption:", error);
        setErrorMsg("Failed to load homes. Please try again.");
      }
    };

    fetchUserHomesAndConsumption();
  }, []);

  const handleRemove = async () => {
    if (!selectedHomeId || !selectedMonth) {
      setErrorMsg("⚠️ Please select both a Home and a Month.");
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setErrorMsg("Please log in to remove consumption");
      return;
    }

    try {
      // Reference to the specific consumption document
      const consumptionDocRef = doc(
        db,
        "users",
        user.uid,
        "homes",
        selectedHomeId,
        "energyUsage",
        `${new Date().getFullYear()}_${selectedMonth}`
      );

      // Delete the document
      await deleteDoc(consumptionDocRef);

      // Update local state to reflect deletion
      const updatedHomes = homes.map(home => {
        if (home.id === selectedHomeId) {
          return {
            ...home,
            consumption: home.consumption.filter(entry => entry.month !== selectedMonth)
          };
        }
        return home;
      });

      setHomes(updatedHomes);

      const selectedHomeName = homes.find(h => h.id === selectedHomeId)?.name || "Selected Home";
      setSuccessMsg(`✅ ${selectedMonth} data removed from ${selectedHomeName}`);

      // Reset selections
      setSelectedMonth("");
      setSelectedHomeId("");
      setErrorMsg("");

      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (error) {
      console.error("Error removing consumption:", error);
      setErrorMsg("⚠️ Failed to remove data. Please try again.");
    }
  };

  const selectedHome = homes.find((h) => h.id === selectedHomeId);

  return (
    <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden">
      {/* Sidebar on the left */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-7xl text-black font-bold">Manage Energy</h1>
          <UserProfile />
        </div>

        {/* White Box Section */}
        <div className="bg-white w-full p-10 rounded-xl shadow-lg">
          <h2 className="text-4xl text-black font-bold mb-2">Remove Energy Consumption</h2>
          <p className="text-gray-600 text-lg mb-8">
            Select a home and month to remove its energy consumption record.
          </p>

          {/* Success/Error Messages */}
          {successMsg && (
            <div className="bg-green-100 text-green-800 text-lg font-medium p-4 rounded mb-6">
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="bg-red-100 text-red-800 text-lg font-medium p-4 rounded mb-6">
              {errorMsg}
            </div>
          )}

          {homes.length === 0 ? (
            <p className="text-gray-600 text-lg">
              No homes found. Please add a home to your profile first.
            </p>
          ) : (
            <>
              {/* Home Dropdown */}
              <div className="mb-6">
                <div className="inline-flex items-center bg-[#f6efe4] rounded-xl px-6 py-3 text-black text-2xl font-bold relative w-fit">
                  <select
                    value={selectedHomeId}
                    onChange={(e) => {
                      setSelectedHomeId(e.target.value);
                      setSelectedMonth("");
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="bg-transparent appearance-none focus:outline-none pr-10 cursor-pointer"
                  >
                    <option value="">Home</option>
                    {homes.map((home) => (
                      <option key={home.id} value={home.id}>
                        {home.name}
                      </option>
                    ))}
                  </select>
                  {/* Custom Dropdown Arrow */}
                  <svg
                    className="w-6 h-6 absolute right-3 pointer-events-none"
                    fill="none"
                    stroke="black"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Month Dropdown */}
              {selectedHome && selectedHome.consumption.length > 0 ? (
                <div className="mb-6">
                  <label className="block font-bold text-black text-xl mb-2">Month</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => {
                      setSelectedMonth(e.target.value);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="w-full p-3 border border-black rounded-md text-lg"
                  >
                    <option value="">-- Select Month --</option>
                    {selectedHome.consumption.map((entry) => (
                      <option key={entry.month} value={entry.month}>
                        {entry.month}
                      </option>
                    ))}
                  </select>
                </div>
              ) : selectedHome ? (
                <p className="text-gray-600 text-lg">
                  No consumption data available for {selectedHome.name}
                </p>
              ) : null}

              {/* Remove Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleRemove}
                  className="bg-red-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-red-700"
                  disabled={!selectedHomeId || !selectedMonth}
                >
                  Remove
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}