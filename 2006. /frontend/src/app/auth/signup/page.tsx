"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/firebaseClient";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";

export default function SignUpPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    day: "",
    month: "",
    year: "",
    gender: "",
  });

  const [error, setError] = useState("");

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const isValidPassword = (password: string) =>
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&^+=.])[A-Za-z\d@$!%*#?&^+=.]{8,}$/.test(password);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidPassword(formData.password)) {
      setError("Password must be at least 8 characters long and include letters, numbers, and special characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!isValidEmail(formData.email)) {
      setError("Invalid email format. Please enter a valid email.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        gender: formData.gender,
        dob: `${formData.day}-${formData.month}-${formData.year}`,
        createdAt: new Date(),
      });

      // Store the userId in localStorage for use during home registration
      localStorage.setItem("userId", user.uid);

      console.log("🔥 Firestore write successful")

      alert("Registered successfully!");
      router.push("/auth/homereg1");
    } catch (err: any) {
      console.error("Signup error:", err.message);
      if (err.code === "auth/email-already-in-use") {
        setError("Email already exists. Please use a different email.");
      } else {
        setError("Signup failed. " + err.message);
      }
    }
  };

  return (
    <div className="flex flex-grow items-center justify-center min-h-screen bg-[#d0ede4] p-8">
      <div className="w-full max-w-2xl rounded-2xl border-2 bg-white p-10 shadow-lg">
        <h2 className="mb-6 text-center text-black text-5xl font-bold">Create account</h2>
        {error && <div className="mb-4 text-red-600 font-semibold text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* First + Last Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-black font-medium">First Name</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className={inputClassName} />
            </div>
            <div>
              <label className="block text-black font-medium">Last Name</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className={inputClassName} />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-black font-medium">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputClassName} />
          </div>

          {/* Password + Confirm */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-black font-medium">Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required className={inputClassName} />
            </div>
            <div>
              <label className="block text-black font-medium">Confirm Password</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className={inputClassName} />
            </div>
          </div>

          {/* Password Instructions */}
          <p className="text-sm text-black">
            Password <span className="font-bold">must</span> be at least 8 characters long with letters, numbers, and special characters.
          </p>

          {/* Date of Birth */}
          <div>
            <label className="block text-black font-medium">Date of Birth</label>
            <div className="grid grid-cols-3 gap-4">
              <select name="day" onChange={handleChange} value={formData.day} className={inputClassName} required>
                <option value="" disabled>Day</option>
                {[...Array(31)].map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
              <select name="month" onChange={handleChange} value={formData.month} className={inputClassName} required>
                <option value="" disabled>Month</option>
                {[
                  "January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"
                ].map((m, i) => <option key={i} value={m}>{m}</option>)}
              </select>
              <select name="year" onChange={handleChange} value={formData.year} className={inputClassName} required>
                <option value="" disabled>Year</option>
                {[...Array(100)].map((_, i) => {
                  const year = new Date().getFullYear() - i;
                  return <option key={i} value={year}>{year}</option>;
                })}
              </select>
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-black font-medium">Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} className={inputClassName} required>
              <option value="" disabled>Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Submit */}
          <button type="submit" className="w-full rounded-md bg-black py-3 text-white text-lg font-semibold hover:bg-gray-900">
            Sign up
          </button>
        </form>
      </div>
    </div>
  );
}

const inputClassName =
  "mt-1 w-full rounded-md border-2 border-black bg-gray-100 px-3 py-2 shadow-sm placeholder-gray-400 text-black";
