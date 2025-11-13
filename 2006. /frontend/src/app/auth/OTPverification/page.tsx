"use client";

import { useState, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function OTPVerificationPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();

  const email = localStorage.getItem("otpEmail") || ""; 

  const handleChange = (index: number, value: string) => {
    if (value.length > 1 || !/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const fullOtp = otp.join("");
    if (fullOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3001/auth/request-otp", {
        email,
        otp: fullOtp,
      });

      if (response.data.success) {
        router.push("/auth/resetpassword"); 
      } else {
        setError("Verification failed.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <div className="flex flex-grow items-center justify-center min-h-screen bg-[#d0ede4] p-8">
      <div className="w-full max-w-lg rounded-2xl border-black border-2 bg-white p-10 shadow-lg">
        <h2 className="mb-4 text-center text-4xl font-bold">OTP Verification</h2>
        <p className="text-black text-center">
          One Time Password (OTP) has been sent to your email.
        </p>
        <p className="text-black text-center mb-6">
          Enter the OTP below to verify it.
        </p>

        {error && <p className="text-red-600 text-center font-medium mb-4">{error}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="space-y-6"
        >
          <div className="flex justify-center space-x-4">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleBackspace(index, e)}
                className="w-14 h-14 border-2 border-black rounded-lg text-center text-2xl font-bold focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-black py-3 text-white text-lg font-semibold hover:bg-gray-900 transition"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
