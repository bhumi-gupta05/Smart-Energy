// pages/auth/forgotpassword/page.tsx

"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await axios.post("http://localhost:3001/auth/request-otp", { email });
      localStorage.setItem("otpEmail", email); // ✅ Save email for OTP & Reset
      setSuccess("OTP has been sent to your email.");
      router.push("/auth/OTPverification"); // ✅ Redirect to OTP page
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to send OTP.");
    }
  };

  return (
    <div className="flex flex-grow items-center justify-center min-h-screen bg-[#d0ede4]">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8 border-2 border-black text-center">
        <h2 className="text-4xl font-bold">Forgot your password</h2>
        <p className="text-gray-700 mt-2">
          Enter your registered email address, and we’ll send you an OTP code.
        </p>

        {error && <p className="text-red-600 mt-4">{error}</p>}
        {success && <p className="text-green-600 mt-4">{success}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="text-left">
            <label htmlFor="email" className="block font-medium">Email address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="mt-1 w-full rounded-md border-2 border-gray-500 px-3 py-2 shadow-sm focus:border-black focus:ring-black"
              required
            />
          </div>

          <button type="submit" className="w-full mt-4 bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-900">
            Send OTP
          </button>
        </form>
      </div>
    </div>
  );
}
