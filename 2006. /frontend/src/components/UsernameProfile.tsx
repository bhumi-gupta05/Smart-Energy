"use client";

import { FaUserCircle } from "react-icons/fa";
import Link from "next/link";

export default function UserProfile() {
  return (
    <Link href="/settings/profile">
      <div className="flex items-center border border-black bg-[#f5eddc] px-6 py-2 rounded-xl cursor-pointer hover:shadow-md transition duration-200">
        <span className="font-bold text-black text-lg mr-2">Username</span>
        <FaUserCircle className="text-black text-xl" />
      </div>
    </Link>
  );
}
