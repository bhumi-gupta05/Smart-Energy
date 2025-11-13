"use client";

import UserProfile from "@/components/UsernameProfile";
import { useState, useEffect } from "react";
import Image from "next/image";
import Sidebar from "@/components/Sidebar";

export default function RebatePage() {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (showPopup) {
      const timer = setTimeout(() => setShowPopup(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [showPopup]);

  const vouchers = [
    { color: "bg-[#F2D7CD]", logo: "/shopee.png" },
    { color: "bg-[#D0EBC5]", logo: "/grabfood.png" },
    { color: "bg-[#f0cddb]", logo: "/foodpanda.png" },
  ];

  return (
    <div className="flex min-h-screen bg-[#d0ede4] overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10 space-y-6 relative">
        {/* Notification Popup */}
        {showPopup && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white text-black px-12 py-8 rounded-xl shadow-2xl text-3xl font-semibold text-center">
              Voucher claimed!
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-7xl text-black font-bold">Rebate</h1>
          <UserProfile />
        </div>

        {/* Voucher Section */}
        <div className="bg-white rounded-xl text-black p-8 shadow-md">
          <h2 className="text-4xl font-bold text-black mb-6">My Vouchers:</h2>
          <ul className="list-disc ml-8 mb-10 text-black text-lg space-y-2">
            <li>Only users whose monthly energy consumption is below the national average qualify.</li>
            <li>Users can claim vouchers once per month.</li>
            <li>The system automatically updates eligibility based on consumption trends.</li>
          </ul>

          {/* Voucher Cards */}
          <div className="space-y-6">
            {vouchers.map((voucher, idx) => (
              <div
                key={idx}
                className={`relative flex items-center justify-between rounded-xl px-10 py-10 ${voucher.color} shadow-md`}
              >
                {/* Left Ticket Notch */}
                <div className="absolute left-[-28px] top-1/2 -translate-y-1/2 w-14 h-14 bg-white rounded-full"></div>

                {/* Logo + Info */}
                <div className="flex items-center space-x-10">
                  <Image
                    src={voucher.logo}
                    alt="Brand Logo"
                    width={150}
                    height={150}
                    className="object-contain"
                    priority
                  />
                  <div className="text-black">
                    <p className="text-5xl font-bold">$5 OFF</p>
                    <p className="text-sm font-medium mt-1 leading-tight">
                      Terms and Conditions Apply <br />
                      Valid for 30 days after claim
                    </p>
                  </div>
                </div>

                {/* Claim Button */}
                <button
                  onClick={() => setShowPopup(true)}
                  className="mr-10 border-2 border-black text-black px-8 py-3 rounded-lg font-semibold text-2xl bg-white hover:bg-black hover:text-white transition"
                >
                  Claim
                </button>

                {/* Right Ticket Notch */}
                <div className="absolute right-[-28px] top-1/2 -translate-y-1/2 w-14 h-14 bg-white rounded-full"></div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
