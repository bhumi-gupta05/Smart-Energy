"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/firebaseClient";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [passwordStrength, setPasswordStrength] = useState<number>(0);

  useEffect(() => {
    const storedEmail = localStorage.getItem("otpEmail");
    if (!storedEmail) {
      router.push("/auth/forgotpassword");
    } else {
      setEmail(storedEmail);
    }
  }, [router]);

  useEffect(() => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-zA-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    setPasswordStrength(strength);
  }, [password]);

  const validatePassword = (pw: string): boolean =>
    pw.length >= 8 &&
    /[a-zA-Z]/.test(pw) &&
    /\d/.test(pw) &&
    /[!@#$%^&*(),.?":{}|<>]/.test(pw);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!email) {
      setError("No email associated with this request.");
      setIsLoading(false);
      return;
    }

    if (!validatePassword(password)) {
      setError("Password must meet all requirements.");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }

    try {
      // Call your backend API
      const response = await axios.post("http://localhost:3001/auth/resetpassword", {
        email,
        newPassword: password,
      });

      if (!response.data.success) {
        throw new Error(response.data.message || "Unknown server error.");
      }

      // Test login with new credentials
      await signInWithEmailAndPassword(auth, email, password);

      localStorage.removeItem("otpEmail");
      router.push("/auth/successpage");
    } catch (err: unknown) {
      console.error("Reset error:", err);

      if (typeof err === "object" && err !== null && "message" in err) {
        setError((err as { message: string }).message);
      } else {
        setError("Password reset failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-grow items-center justify-center min-h-screen bg-[#d0ede4] p-4 sm:p-8">
      <div className="w-full max-w-lg rounded-2xl bg-white border-black border-2 p-6 sm:p-10 shadow-lg">
        <h2 className="mb-4 text-center text-black text-3xl sm:text-4xl font-bold">Reset Password</h2>
        <p className="text-black text-left mb-4">Enter a new password below to change your password.</p>

        {/* Requirements Display */}
        <div className="mb-6">
          <h3 className="text-black font-medium mb-2">Password Requirements:</h3>
          <ul className="text-black text-sm space-y-1">
            <li className={password.length >= 8 ? "text-green-600" : "text-gray-500"}>✓ At least 8 characters</li>
            <li className={/[a-zA-Z]/.test(password) ? "text-green-600" : "text-gray-500"}>✓ Contains a letter</li>
            <li className={/\d/.test(password) ? "text-green-600" : "text-gray-500"}>✓ Contains a number</li>
            <li className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "text-green-600" : "text-gray-500"}>✓ Contains a special character</li>
          </ul>

          {password && (
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full ${
                    passwordStrength === 4
                      ? "bg-green-600"
                      : passwordStrength >= 2
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{ width: `${(passwordStrength / 4) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs mt-1 text-gray-600">
                Password strength: {["Weak", "Fair", "Good", "Strong"][passwordStrength - 1] || "Very Weak"}
              </p>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded">
            <p>{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-black font-medium mb-1">New Password*</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="mt-1 w-full rounded-md border-2 border-black bg-gray-100 px-3 py-2 shadow-sm pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-black"
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-black font-medium mb-1">Confirm Password*</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="mt-1 w-full rounded-md border-2 border-black bg-gray-100 px-3 py-2 shadow-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || passwordStrength < 4 || password !== confirmPassword}
            className={`w-full rounded-md py-3 text-lg font-semibold transition ${
              isLoading
                ? "bg-gray-400 cursor-not-allowed"
                : passwordStrength === 4 && password === confirmPassword
                ? "bg-black text-white hover:bg-gray-900"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {isLoading ? "Processing..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
