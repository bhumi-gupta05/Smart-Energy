"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/firebaseClient";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function HomeRegistration() {
  const router = useRouter();
  const [isAdditionalHome, setIsAdditionalHome] = useState(false);

  useEffect(() => {
    // Check if this is an additional home registration
    const additionalHome = localStorage.getItem("isAdditionalHome") === "true";
    setIsAdditionalHome(additionalHome);

    // Clear the flag
    localStorage.removeItem("isAdditionalHome");
  }, []);

  const [formData, setFormData] = useState({
    residence: "",
    region: "",
    planningArea: "",
    dwellingType: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form Data:", formData);

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        console.error("Missing user ID");
        router.push("/auth/login");
        return;
      }

      // Create a homes subcollection under the user document
      const homesCollectionRef = collection(db, "users", userId, "homes");

      // Add a new document to the homes subcollection with auto-generated ID
      const homeDocRef = await addDoc(homesCollectionRef, {
        ...formData,
        createdAt: serverTimestamp()
      });

      console.log("🏠 Home data saved with ID:", homeDocRef.id);

      // Store the homeId in localStorage for later use
      localStorage.setItem("currentHomeId", homeDocRef.id);

      // Check if this is an additional home registration
      if (isAdditionalHome) {
        // Redirect back to manage homes page
        router.push("/settings/manageHome");
      } else {
        // First home registration - redirect to dashboard
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("❌ Failed to save home data:", error);
      alert("Error saving your home registration. Please try again.");
    }
  };

  return (
    <div className="flex flex-grow items-center justify-center min-h-screen p-8 bg-[#d0ede4]">
      <div className="w-full max-w-2xl rounded-2xl border-2 bg-white p-12 shadow-lg">
        <h2 className="mb-10 text-center text-5xl font-bold">
          {isAdditionalHome ? "Add Another Home" : "Home Registration"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-8 text-xl">
          <div>
            <label className="block font-semibold mb-2">
              Name of Residence or Building:
            </label>
            <input
              type="text"
              name="residence"
              value={formData.residence}
              onChange={handleChange}
              placeholder="Enter"
              className="w-full rounded-md border-2 border-black text-black bg-gray-100 px-4 py-3 placeholder-gray-500 focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">Region:</label>
            <select
              name="region"
              value={formData.region}
              onChange={handleChange}
              className="w-full rounded-md border-2 border-black text-gray-400  bg-gray-100 px-4 py-3 focus:ring-black"
              required
            >
              <option value="">Select</option>
              <option value="Central Region">Central Region</option>
              <option value="East Region">East Region</option>
              <option value="North Region">North Region</option>
              <option value="North-East Region">North-East Region</option>
              <option value="West Region">West Region</option>
            </select>
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">Planning Area</label>
            <select
              name="planningArea"
              value={formData.planningArea}
              onChange={handleChange}
              className="w-full rounded-md border-2 border-black text-gray-400 bg-gray-100 px-4 py-3 focus:ring-black"
              required
            >
              <option value="">Select</option>
              <optgroup label="Central Region">
                <option value="Bishan">Bishan</option>
                <option value="Bukit Merah">Bukit Merah</option>
                <option value="Bukit Timah">Bukit Timah</option>
                <option value="Downtown Core">Downtown Core</option>
                <option value="Geylang">Geylang</option>
                <option value="Kallang">Kallang</option>
                <option value="Marine Parade">Marine Parade</option>
                <option value="Newton">Newton</option>
                <option value="Novena">Novena</option>
                <option value="Orchard">Orchard</option>
                <option value="Outram">Outram</option>
                <option value="Queenstown">Queenstown</option>
                <option value="River Valley">River Valley</option>
                <option value="Rochor">Rochor</option>
                <option value="Singapore River">Singapore River</option>
                <option value="Southern Islands">Southern Islands</option>
                <option value="Tanglin">Tanglin</option>
                <option value="Toa Payoh">Toa Payoh</option>
              </optgroup>
              <optgroup label="East Region">
                <option value="Bedok">Bedok</option>
                <option value="Changi">Changi</option>
                <option value="Changi Bay">Changi Bay</option>
                <option value="Pasir Ris">Pasir Ris</option>
                <option value="Paya Lebar">Paya Lebar</option>
                <option value="Tampines">Tampines</option>
              </optgroup>
              <optgroup label="North Region">
                <option value="Central Water Catchment">Central Water Catchment</option>
                <option value="Lim Chu Kang">Lim Chu Kang</option>
                <option value="Mandai">Mandai</option>
                <option value="Sembawang">Sembawang</option>
                <option value="Simpang">Simpang</option>
                <option value="Sungei Kadut">Sungei Kadut</option>
                <option value="Woodlands">Woodlands</option>
                <option value="Yishun">Yishun</option>
              </optgroup>
              <optgroup label="North-East Region">
                <option value="Ang Mo Kio">Ang Mo Kio</option>
                <option value="Hougang">Hougang</option>
                <option value="North-Eastern Islands">North-Eastern Islands</option>
                <option value="Punggol">Punggol</option>
                <option value="Seletar">Seletar</option>
                <option value="Sengkang">Sengkang</option>
                <option value="Serangoon">Serangoon</option>
              </optgroup>
              <optgroup label="West Region">
                <option value="Bukit Batok">Bukit Batok</option>
                <option value="Bukit Panjang">Bukit Panjang</option>
                <option value="Choa Chu Kang">Choa Chu Kang</option>
                <option value="Clementi">Clementi</option>
                <option value="Jurong East">Jurong East</option>
                <option value="Jurong West">Jurong West</option>
                <option value="Pioneer">Pioneer</option>
                <option value="Tengah">Tengah</option>
                <option value="Tuas">Tuas</option>
                <option value="Western Islands">Western Islands</option>
                <option value="Western Water Catchment">Western Water Catchment</option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">Dwelling Type</label>
            <select
              name="dwellingType"
              value={formData.dwellingType}
              onChange={handleChange}
              className="w-full rounded-md border-2 border-black text-gray-400 bg-gray-100 px-4 py-3 focus:ring-black"
              required
            >
              <option value="">Select</option>
              <option value="1-room / 2-room">1-room / 2-room</option>
              <option value="3-room">3-room</option>
              <option value="4-room">4-room</option>
              <option value="5-room and Executive">5-room and Executive</option>
              <option value="Landed Properties">Landed Properties</option>
              <option value="Private Apartments and Condominiums">
                Private Apartments and Condominiums
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-md border-2 border-black bg-gray-100 px-4 py-3 text-black placeholder-gray-500 focus:ring-2 focus:ring-black"
            >
            {isAdditionalHome ? "Add Home" : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}