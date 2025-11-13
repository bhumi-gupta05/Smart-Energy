"use client";

import { useState } from 'react';
import Link from 'next/link';
import { FiAlertTriangle } from "react-icons/fi";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/firebaseClient"; 
import { useRouter } from "next/navigation";

export const dynamic = "force-dynamic"; 

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [isPending, setIsPending] = useState(false); 
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsPending(true); // Start loading

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard"); 
    } catch (err: any) {
      console.error("Login failed:", err.message);

      if (attemptsLeft > 1) {
        setError("ERROR: Incorrect email or password");
        setAttemptsLeft(attemptsLeft - 1);
      } else {
        setError("Your account has reached the maximum number of failed login attempts and has been temporarily blocked for 15 minutes. Please reset your password.");
      }
    } finally {
      setIsPending(false); 
    }
  };

  return (
<div className="flex items-center justify-center min-h-screen bg-[#d0ede4] p-4">
<div className="w-full max-w-lg rounded-2xl bg-white p-12 shadow-lg border-2 border-black">
        <h2 className="mb-6 text-center text-black text-6xl font-thin">Login</h2>

        {error && (
          <div className="flex items-center space-x-3 mb-4 p-4 bg-red-100 border-2 border-red-600 rounded-lg w-full text-red-700">
            <FiAlertTriangle className={`${attemptsLeft > 0 ? "h-10 w-10" : "h-16 w-16"} text-red-600`} />
            <div>
              <p className="text-md font-medium">{error}</p>
              {attemptsLeft > 1 && <p className="text-md font-medium">{attemptsLeft} attempts remaining</p>}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-black font-medium">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="mt-1 w-full rounded-md border-2 border-gray-500 bg-gray-100 px-4 py-3 shadow-sm placeholder-gray-400 focus:border-black focus:ring-black"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-black font-medium">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1 w-full rounded-md border-2 border-gray-500 bg-gray-100 px-4 py-3 shadow-sm placeholder-gray-400 focus:border-black focus:ring-black"
              required
            />
          </div>
          <div className="text-left text-black text-sm">
            Forgot Password?  
            <Link href="/auth/forgotpassword" className="text-black underline"> Click Here</Link>
          </div>
          <button type="submit" className="w-full rounded-md bg-black py-3 text-white hover:bg-gray-900">
            {isPending ? "Processing..." : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-center text-black text-sm">
          Need an account?  
          <Link href="/auth/signup" className="font-medium text-black underline cursor-pointer hover:text-gray-700 transition">
            {" "}Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
