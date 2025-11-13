"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaUserCircle } from "react-icons/fa";
import UserProfile from "@/components/UsernameProfile";
import Sidebar from "@/components/Sidebar";
import { auth, db } from "@/firebaseClient";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function ProfileSettings() {
  const router = useRouter();

  const [showConfirm, setShowConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    dob: "",
    gender: "",
  });
  const [originalData, setOriginalData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    dob: "",
    gender: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch user data from Firestore
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          console.log("No user is logged in");
          router.push("/auth/login");
          return;
        }

        // Get user document from Firestore
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();

          // Set form data with user data from Firestore
          const userProfile = {
            firstName: userData.firstName || "",
            lastName: userData.lastName || "",
            email: userData.email || user.email || "",
            dob: userData.dob || "",
            gender: userData.gender || "",
          };

          setFormData(userProfile);
          setOriginalData(userProfile);
        } else {
          // If user doc doesn't exist, initialize with auth email
          setFormData({
            firstName: "",
            lastName: "",
            email: user.email || "",
            dob: "",
            gender: "",
          });
          setOriginalData({
            firstName: "",
            lastName: "",
            email: user.email || "",
            dob: "",
            gender: "",
          });
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching user data:", error);
        setLoading(false);
      }
    };

    fetchUserData();
  }, [router]);

  // Clear success message after timeout
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 2000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await auth.signOut();
      setShowConfirm(false);
      router.push("/landingpage");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Validate email format
  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Save updated profile to Firestore
  const handleSave = async () => {
    setError("");
    setSuccess("");

    // Form validation
    if (!validateEmail(formData.email)) {
      setError("Invalid email format.");
      return;
    }

    if (!formData.dob || isNaN(Date.parse(formData.dob))) {
      setError("Date of Birth is invalid.");
      return;
    }

    if (!["F", "M"].includes(formData.gender)) {
      setError("Gender must be either 'F' or 'M'.");
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) {
        setError("User not authenticated");
        return;
      }

      // Update user document in Firestore
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        dob: formData.dob,
        gender: formData.gender,
        updatedAt: new Date()
      });

      // Update original data with the new values
      setOriginalData({...formData});
      setSuccess("✅ Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      setError("Failed to update profile. Please try again.");
    }
  };

  // Cancel editing and reset form
  const handleCancel = () => {
    setFormData(originalData);
    setError("");
    setIsEditing(false);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 space-y-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl text-teal-800 animate-pulse">Loading profile data...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#E7F4F3] overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-7xl font-bold text-slate-800">Settings</h1>
          <UserProfile />
        </div>

        {/* Main Section */}
        <div className="bg-white w-full p-12 rounded-xl shadow-lg flex flex-col lg:flex-row gap-12 items-start">
          {/* Left: Profile Pic */}
          <div className="w-full lg:w-1/3 flex flex-col items-center">
            <h2 className="text-5xl font-bold mb-6  text-left w-full text-black">My Profile</h2>
            <div className="border-2 border-black-600/20 rounded-xl p-8 w-full h-[450px] flex flex-col items-center justify-center text-center shadow-sm">
              <FaUserCircle className="text-[160px] mb-6 text-slate-600" />
              <div className="bg-white px-8 py-3 rounded-md text-black border-2 border-black font-bold text-2xl text-black-700 shadow-sm">
                {formData.firstName + " " + formData.lastName}
              </div>
            </div>
          </div>

          {/* Right: Editable Profile Form */}
          <div className="w-full lg:w-2/3 flex text-black flex-col gap-6 text-2xl">
            {["firstName", "lastName", "email", "dob", "gender"].map((field) => (
              <div key={field} className="flex flex-col">
                <label className="font-semibold mb-2 capitalize text-slate-700">
                  {field === "dob"
                    ? "Date of Birth"
                    : field === "gender"
                      ? "Gender"
                      : field.replace(/([A-Z])/g, " $1")}
                  :
                </label>
                {isEditing ? (
                  <input
                    type={field === "dob" ? "date" : "text"}
                    value={formData[field as keyof typeof formData]}
                    onChange={(e) =>
                      setFormData({ ...formData, [field]: e.target.value })
                    }
                    className="border border-slate-300 bg-white rounded-md px-4 py-2 text-xl text-slate-700 focus:border-emerald-500 focus:ring focus:ring-emerald-200 transition-all"
                  />
                ) : (
                  <div className="border border-slate-200 bg-slate-50 rounded-md px-4 py-3 text-xl text-slate-700">
                    {formData[field as keyof typeof formData]}
                  </div>
                )}
              </div>
            ))}

            {/* Feedback */}
            {error && <p className="text-rose-600 mt-2 font-medium">{error}</p>}
            {success && <p className="text-black-600 mt-2 font-medium">{success}</p>}

            {/* Action Buttons */}
            <div className="flex justify-end mt-6 space-x-4">
              {!isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-md font-semibold text-2xl shadow-sm transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-3 rounded-md font-semibold text-2xl shadow-sm transition-colors"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-md font-semibold text-2xl shadow-sm transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-slate-400 hover:bg-slate-500 text-white px-8 py-3 rounded-md font-semibold text-2xl shadow-sm transition-colors"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Confirmation Modal */}
        {showConfirm && (
          <div className="fixed inset-0 backdrop-blur-sm bg-slate-900/20 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-xl text-center w-[400px] border border-slate-200">
              <h3 className="text-2xl font-bold mb-6 text-slate-800">
                Are you sure you want to log out?
              </h3>
              <div className="flex justify-between">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="bg-slate-400 hover:bg-slate-500 text-white px-6 py-2 rounded-md text-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-2 rounded-md text-lg transition-colors"
                >
                  Yes, Log out
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}