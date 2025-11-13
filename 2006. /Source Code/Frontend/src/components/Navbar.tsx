"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { leagueSpartan } from "@/styles/fonts"; 
import "@/styles/globals.css";

export default function Navbar() {
  const pathname = usePathname();

  // Check if the user is on an authentication page (login or signup)
  const isAuthPage = pathname.startsWith("/auth/login") || pathname.startsWith("/auth/signup") || pathname.startsWith("/auth/forgotpassword") 
  || pathname.startsWith("/auth/resetpassword") || pathname.startsWith("/auth/OTPverification") || pathname.startsWith("/auth/successpage")
  || pathname.startsWith("/auth/homereg");

  if (isAuthPage) {
    return (
      <nav className="w-full bg-black p-1 flex justify-between items-center">
        <div className="flex space-x-2 pl-4">
          <span className="w-2 h-2 bg-white rounded-full"></span>
          <span className="w-2 h-2 bg-white rounded-full"></span>
          <span className="w-2 h-2 bg-white rounded-full"></span>
        </div>
        <span className="text-white text-lg font-bold pr-4">Smart Energy</span>
      </nav>
    );
  }

  return (
    <nav className="w-full flex items-center justify-between px-10 py-4 bg-gradient-to-r from-yellow-100 to-green-100 shadow-md">
      {/* Logo */}
      <h1
        className={`font-bold text-green-800 ${leagueSpartan.className}`}
        style={{ fontSize: "6rem" }}
      >
        SMART ENERGY
      </h1>

      {/* Navigation + Auth Buttons */}
      <div className="flex items-center space-x-8">
        {/* Navigation Links */}
        <div className="space-x-8 text-black text-2xl font-semibold">
          <Link href="/landingpage#home" className="text-black hover:text-green-800 cursor-pointer">Home</Link>
          <Link href="/landingpage#about" className="text-black hover:text-green-800 cursor-pointer">About Us</Link>
          <Link href="/landingpage#services" className="text-black hover:text-green-800 cursor-pointer">Services</Link>
        </div>

        {/* Auth Buttons */}
        <div className="space-x-4">
          <Link href="/auth/login">
            <button className="border-2 border-black text-black px-4 py-2 rounded-md text-xl font-bold hover:bg-white transition duration-200">
              Login
            </button>
          </Link>
          <Link href="/auth/signup">
            <button className="border-2 border-black text-black px-4 py-2 rounded-md text-xl font-bold hover:bg-white transition duration-200">
              Sign up
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
