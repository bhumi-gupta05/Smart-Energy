"use client";

import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import Link from "next/link";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebaseClient";

export default function UserProfile() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("🔐 Auth state changed:", user);
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          console.log("📄 Firestore user data:", userData);
          const fullName =
            (userData.firstName?.trim() || "User") +
            " " +
            (userData.lastName || "");
          setUsername(fullName);
        } else {
          console.warn("⚠️ User document not found in Firestore");
        }
      } else {
        console.log("🚫 No user is logged in.");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Link href="/settings/profile">
      <div className="flex items-center border border-black bg-[#f5eddc] px-6 py-2 rounded-xl cursor-pointer hover:shadow-md transition duration-200">
        <span className="font-bold text-black text-lg mr-2">
          {loading ? "Loading..." : username || "User"}
        </span>
        <FaUserCircle className="text-black text-xl" />
      </div>
    </Link>
  );
}
