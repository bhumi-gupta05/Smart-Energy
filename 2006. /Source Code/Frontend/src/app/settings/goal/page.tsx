"use client";
import { useState, useEffect } from "react";
import { poppins } from "@/styles/fonts";
import UserProfile from "@/components/UsernameProfile";
import Sidebar from "@/components/Sidebar";
import { auth, db } from "@/firebaseClient";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  setDoc
} from "firebase/firestore";

interface Home {
  id: string;
  name?: string;
  region?: string;
  flatType?: string;
}

interface HomeGoals {
  electricityGoal: number;
  gasGoal: number;
}

export default function Goal() {
  const [homes, setHomes] = useState<Home[]>([]);
  const [selectedHome, setSelectedHome] = useState<Home | null>(null);
  const [homeGoals, setHomeGoals] = useState<HomeGoals>({
    electricityGoal: 3000,
    gasGoal: 150
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<'select' | 'set-goals'>('select');

  // Fetch homes for the user
  useEffect(() => {
    const fetchHomes = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          console.log("No user is logged in");
          setLoading(false);
          return;
        }

        // Fetch homes
        const homesCollectionRef = collection(db, "users", user.uid, "homes");
        const homesSnapshot = await getDocs(homesCollectionRef);

        const homesData: Home[] = [];
        for (const homeDoc of homesSnapshot.docs) {
          const homeData = homeDoc.data();
          homesData.push({
            id: homeDoc.id,
            name: homeData.residence || `Home ${homesData.length + 1}`,
            region: homeData.region || homeData.planningArea,
            flatType: homeData.flatType
          });
        }

        // Fallback to default if no homes found
        if (homesData.length === 0) {
          homesData.push(
            { id: "home1", name: "Home 1", region: "Jurong", flatType: "4-room" },
            { id: "home2", name: "Home 2", region: "Bedok", flatType: "3-room" }
          );
        }

        setHomes(homesData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching homes:", error);
        setLoading(false);
      }
    };

    fetchHomes();
  }, []);

  // Select home handler
  const handleHomeSelect = async (home: Home) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Try to fetch existing goals for this home
      const goalsDocRef = doc(db, "users", user.uid, "homes", home.id, "goals", "energyGoals");
      const goalsSnapshot = await getDoc(goalsDocRef);

      // Set selected home and existing goals (or defaults)
      setSelectedHome(home);
      setHomeGoals({
        electricityGoal: goalsSnapshot.exists()
          ? goalsSnapshot.data().electricityGoal || 3000
          : 3000,
        gasGoal: goalsSnapshot.exists()
          ? goalsSnapshot.data().gasGoal || 150
          : 150
      });
      setStage('set-goals');
    } catch (error) {
      console.error("Error selecting home:", error);
    }
  };

  // Goal sliders change handler
  const handleGoalChange = (field: keyof HomeGoals, value: number) => {
    setHomeGoals(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save goals handler
  const handleSave = async () => {
    try {
      const user = auth.currentUser;
      if (!user || !selectedHome) {
        console.log("No user or home selected");
        return;
      }

      // Save goals for selected home
      const goalsDocRef = doc(
        db,
        "users",
        user.uid,
        "homes",
        selectedHome.id,
        "goals",
        "energyGoals"
      );

      // Set or update the goals document
      await setDoc(goalsDocRef, {
        electricityGoal: homeGoals.electricityGoal,
        gasGoal: homeGoals.gasGoal,
        updatedAt: new Date()
      }, { merge: true });

      setSuccessMessage("✅ Goals saved successfully!");

      // Optional: Reset to home selection after saving
      setStage('select');
      setSelectedHome(null);
    } catch (error) {
      console.error("Error saving goals:", error);
      setSuccessMessage("❌ Failed to save goals. Please try again.");
    }
  };

  // Auto-clear success message
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden justify-center items-center">
        <div className="text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-7xl text-black font-bold">Settings</h1>
          <UserProfile />
        </div>

        {/* White Content Box */}
        <div className="bg-white w-full p-10 rounded-lg shadow-lg">
          <h2 className="text-4xl text-black font-bold mb-2">
            {stage === 'select' ? 'Select Home' : 'Set Energy Consumption Goals'}
          </h2>
          <p className={`text-gray-600 text-lg mb-6 ${poppins.className}`}>
            {stage === 'select'
              ? 'Choose a home to set energy consumption goals'
              : 'Set energy consumption goals for your selected household'}
          </p>

          {/* Success Message */}
          {successMessage && (
            <div className={`
              ${successMessage.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} 
              text-lg font-semibold px-4 py-3 rounded mb-6
            `}>
              {successMessage}
            </div>
          )}

          {/* Home Selection Stage */}
          {stage === 'select' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {homes.map((home) => (
                <button
                  key={home.id}
                  onClick={() => handleHomeSelect(home)}
                  className="bg-[#F6EFE4] hover:bg-[#e6d8c9] transition-colors
                    rounded-lg p-6 text-left space-y-2
                    border-2 border-transparent hover:border-green-600"
                >
                  <div className="text-xl font-bold">{home.name}</div>
                  <div className="text-gray-600">
                    {home.region} • {home.flatType}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Goal Setting Stage */}
          {stage === 'set-goals' && selectedHome && (
            <>
              <div className="mb-10">
                <span className="inline-block text-xl bg-[#F6EFE4] text-black font-bold px-4 py-1 rounded-md mb-4">
                  {selectedHome.name}
                </span>

                <h3 className="text-lg font-bold text-black mt-4 mb-4">Utilities:</h3>

                {/* Electricity Slider */}
                <div className="flex items-center mb-6">
                  <label className="w-32 font-medium text-black text-base">Electricity</label>
                  <input
                    type="range"
                    min={0}
                    max={5000}
                    step={100}
                    value={homeGoals.electricityGoal}
                    onChange={(e) =>
                      handleGoalChange('electricityGoal', Number(e.target.value))
                    }
                    className="flex-grow mx-4 accent-green-800"
                  />
                  <span className="text-base text-black w-32 text-right">
                    {homeGoals.electricityGoal} kWh/month
                  </span>
                </div>

                {/* Gas Slider */}
                <div className="flex items-center">
                  <label className="w-32 font-medium text-black text-base">Gas</label>
                  <input
                    type="range"
                    min={0}
                    max={500}
                    step={10}
                    value={homeGoals.gasGoal}
                    onChange={(e) =>
                      handleGoalChange('gasGoal', Number(e.target.value))
                    }
                    className="flex-grow mx-4 accent-green-800"
                  />
                  <span className="text-base text-black w-32 text-right">
                    {homeGoals.gasGoal} m³/month
                  </span>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end space-x-4 mt-6">
                <button
                  onClick={() => setStage('select')}
                  className="bg-gray-300 text-black px-6 py-2 rounded-md font-semibold text-base"
                >
                  Back
                </button>
                <button
                  className="bg-green-700 text-white px-6 py-2 rounded-md font-semibold text-base"
                  onClick={handleSave}
                >
                  Save
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}