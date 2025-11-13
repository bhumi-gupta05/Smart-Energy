// Updated ManageHome.tsx with improvements

"use client";
import { useState, useEffect } from "react";
import UserProfile from "@/components/UsernameProfile";
import { useRouter } from "next/navigation";
import RemoveConfirmationModal from "@/components/RemoveConfirmationModal";
import Sidebar from "@/components/Sidebar";
import { db } from "@/firebaseClient";
import { collection, getDocs, doc, deleteDoc, query, orderBy } from "firebase/firestore"; // Added query and orderBy

export default function ManageHome() {
  const [homes, setHomes] = useState([]);
  const [selectedHomeId, setSelectedHomeId] = useState<string | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  // Fetch homes from Firestore
  useEffect(() => {
    const fetchHomes = async () => {
      try {
        setLoading(true);

        // Get userId from localStorage
        const userId = localStorage.getItem("userId");
        if (!userId) {
          setSessionExpired(true);
          router.push("/auth/login");
          return;
        }

        // Reference to the homes subcollection
        const homesCollectionRef = collection(db, "users", userId, "homes");

        // CHANGE 1: Add ordering to fetch the most recent homes first
        const homesQuery = query(homesCollectionRef, orderBy("createdAt", "desc"));

        // Use homesQuery instead of homesCollectionRef
        const homesSnapshot = await getDocs(homesQuery);

        const homesData = homesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setHomes(homesData);

        // CHANGE 2: Set first home as selected by default if available
        if (homesData.length > 0 && !selectedHomeId) {
          setSelectedHomeId(homesData[0].id);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching homes:", error);
        setErrorMessage("Failed to load homes. Please try again.");
        setLoading(false);
      }
    };

    fetchHomes();

    // Set session expiration timeout
    const timeout = setTimeout(() => {
      setSessionExpired(true);
      setShowConfirmationModal(false);
    }, 180000); // 3 minutes

    return () => clearTimeout(timeout);
  }, [router, selectedHomeId]);

  const handleRemoveHome = async () => {
    if (sessionExpired) {
      router.push("/auth/login");
      return;
    }

    if (selectedHomeId === null) {
      setErrorMessage("Please select a valid home.");
      return;
    }

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setSessionExpired(true);
        router.push("/auth/login");
        return;
      }

      // Delete home document from Firestore
      const homeDocRef = doc(db, "users", userId, "homes", selectedHomeId);
      await deleteDoc(homeDocRef);

      // Update UI
      setHomes(homes.filter((home) => home.id !== selectedHomeId));
      setSuccessMessage("Home has been successfully removed.");
      setSelectedHomeId(null);
      setShowConfirmationModal(false);
      setErrorMessage("");
    } catch (error) {
      console.error("Error removing home:", error);
      setErrorMessage("Failed to remove home. Please try again.");
      setShowConfirmationModal(false);
    }
  };

  // Handle Add Home button - redirect to Home Registration page
  const handleAddHome = () => {
    // Store that we're adding an additional home (not first home)
    localStorage.setItem("isAdditionalHome", "true");
    router.push("/auth/homereg2");
  };

  const selectedHome = homes.find((home) => home.id === selectedHomeId);

  return (
    <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 min-h-screen p-6 md:p-10 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-7xl text-black font-bold">Settings</h1>
          <UserProfile />
        </div>

        {/* Content Box */}
        <div className="bg-white w-full h-[800px] p-10 rounded-xl shadow-lg overflow-y-auto">
          <h2 className="text-5xl text-black font-bold mb-8">Manage Home</h2>

          {successMessage && (
            <div className="bg-green-100 text-green-800 text-xl font-semibold p-4 rounded mb-6">
              ✅ {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="bg-red-100 text-red-800 text-xl font-semibold p-4 rounded mb-6">
              ⚠️ {errorMessage}
            </div>
          )}

          {loading ? (
            <div className="text-2xl">Loading homes...</div>
          ) : homes.length === 0 ? (
            <div className="text-2xl mb-6">No homes found. Add a home to get started.</div>
          ) : (
            <>
              {/* Home Dropdown */}
              <div className="mb-10">
                <div className="inline-flex items-center bg-[#f6efe4] rounded-xl px-4 py-2 text-2xl font-bold relative w-fit">
                  <select
                    value={selectedHomeId ?? ""}
                    onChange={(e) => setSelectedHomeId(e.target.value)}
                    className="bg-transparent text-black appearance-none focus:outline-none pr-6 cursor-pointer"
                  >
                    <option value="">Select Home</option>
                    {homes.map((home) => (
                      <option key={home.id} value={home.id}>
                        {home.residence}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-6 h-6 absolute right-2 pointer-events-none"
                    fill="none"
                    stroke="black"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Home Details */}
              {selectedHome && (
                <div className="space-y-6 text-2xl mb-10">
                  <div className="flex items-center gap-8">
                    <label className="w-[300px] text-black font-semibold">Name of Residence or Building:</label>
                    <div className="border border-black text-black bg-[#f8f9fc] rounded-md px-4 py-2 w-full max-w-[800px]">
                      {selectedHome.residence}
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <label className="w-[300px] text-black font-semibold">Region:</label>
                    <div className="border border-black text-black bg-[#f8f9fc] rounded-md px-4 py-2 w-full max-w-[800px]">
                      {selectedHome.region}
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <label className="w-[300px] text-black font-semibold">Planning Area:</label>
                    <div className="border border-black text-black bg-[#f8f9fc] rounded-md px-4 py-2 w-full max-w-[800px]">
                      {selectedHome.planningArea}
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <label className="w-[300px] text-black font-semibold">Dwelling Type:</label>
                    <div className="border border-black text-black bg-[#f8f9fc] rounded-md px-4 py-2 w-full max-w-[800px]">
                      {selectedHome.dwellingType}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Buttons */}
          <div className="flex justify-end space-x-4 mt-8">
            <button
              onClick={handleAddHome}
              className="bg-green-700 text-white px-6 py-2 rounded-md font-semibold text-lg hover:bg-green-800"
            >
              Add Home
            </button>

            {/* CHANGE 3: Improve button styling for disabled state */}
            <button
              onClick={() => {
                if (selectedHomeId !== null) {
                  setShowConfirmationModal(true);
                  setSuccessMessage("");
                  setErrorMessage("");
                } else {
                  setErrorMessage("Please select a home to remove.");
                }
              }}
              className={`${
                homes.length === 0 ? "bg-red-300 cursor-not-allowed" : "bg-red-500 hover:bg-red-600"
              } text-white px-6 py-2 rounded-md font-semibold text-lg`}
              disabled={homes.length === 0}
            >
              Remove Home
            </button>
          </div>
        </div>

        {/* Confirmation Modal */}
        {showConfirmationModal && selectedHomeId !== null && (
          <RemoveConfirmationModal
            homeName={
              homes.find((home) => home.id === selectedHomeId)?.residence || "this home"
            }
            onCancel={() => {
              setShowConfirmationModal(false);
              setSelectedHomeId(null);
            }}
            onConfirm={handleRemoveHome}
          />
        )}
      </main>
    </div>
  );
}