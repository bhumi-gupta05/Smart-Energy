'use client';

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Squares2X2Icon,
  BoltIcon,
  Cog6ToothIcon,
  BanknotesIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  XMarkIcon,
  Bars3Icon
} from "@heroicons/react/24/solid";

export default function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [energyOpen, setEnergyOpen] = useState(false);

  return (
    <div className="relative">
      {/* Hamburger Button when Sidebar is CLOSED */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed top-4 left-4 z-50 bg-white text-green-800 p-2 rounded-full shadow-md hover:bg-green-100"
        >
          <Bars3Icon className="w-6 h-6" />
        </button>
      )}

      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="w-64 bg-green-800 text-white min-h-screen p-5 transition-all duration-300 relative rounded-r-2xl">
        {/* X Close Button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-4 z-50 bg-white text-green-800 p-2 rounded-full shadow-md hover:bg-green-100"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>

          {/* Content shifted down */}
          <div className="pt-20">
            <div className="flex flex-col items-center mb-8">
              <h2 className="text-3xl font-bold text-center mb-2 leading-tight">
                <span>Smart Energy</span><br />
              </h2>
              <Image
                src="/smart_energy_logo.png"
                alt="Smart Energy Logo"
                width={80}
                height={80}
              />
            </div>

            <nav className="space-y-4">
              {/* Dashboard */}
              <Link
                href="/dashboard"
                className="flex items-center space-x-2 hover:bg-black p-2 rounded"
              >
                <Squares2X2Icon className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>

              {/* Manage Energy Dropdown */}
              <button
                onClick={() => setEnergyOpen(!energyOpen)}
                className="flex items-center justify-between w-full hover:bg-black p-2 rounded"
              >
                <div className="flex items-center space-x-2">
                  <BoltIcon className="w-5 h-5" />
                  <span>Manage Energy</span>
                </div>
                {energyOpen ? (
                  <ChevronUpIcon className="w-4 h-4" />
                ) : (
                  <ChevronDownIcon className="w-4 h-4" />
                )}
              </button>

              {energyOpen && (
                <div className="ml-8 space-y-1 text-sm">
                  <Link href="/manageEnergy/addconsumption" className="block hover:underline">
                    • Add consumption
                  </Link>
                  <Link href="/manageEnergy/removeconsumption" className="block hover:underline">
                    • Remove consumption
                  </Link>
                </div>
              )}

              {/* Settings Dropdown */}
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className="flex items-center justify-between w-full hover:bg-black p-2 rounded"
              >
                <div className="flex items-center space-x-2">
                  <Cog6ToothIcon className="w-5 h-5" />
                  <span>Settings</span>
                </div>
                {settingsOpen ? (
                  <ChevronUpIcon className="w-4 h-4" />
                ) : (
                  <ChevronDownIcon className="w-4 h-4" />
                )}
              </button>

              {settingsOpen && (
                <div className="ml-8 space-y-1 text-sm">
                  <Link href="/settings/goal" className="block hover:underline">
                    • Goal
                  </Link>
                  <Link href="/settings/profile" className="block hover:underline">
                    • Profile
                  </Link>
                  <Link href="/settings/manageHome" className="block hover:underline">
                    • Manage Home
                  </Link>
                </div>
              )}

              {/* Rebate */}
              <Link
                href="/rebate"
                className="flex items-center space-x-2 hover:bg-black p-2 rounded"
              >
                <BanknotesIcon className="w-5 h-5" />
                <span>Rebate</span>
              </Link>
            </nav>
          </div>
        </aside>
      )}
    </div>
  );
}
