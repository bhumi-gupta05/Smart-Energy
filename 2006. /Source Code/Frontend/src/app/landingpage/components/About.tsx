"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import "@/styles/globals.css";
import { leagueSpartan, sanchez } from "@/styles/fonts";

export default function About() {
  return (
    <section 
      id="about" 
      className=" flex-1 flex flex-col items-center justify-start py-16 md:py-20 lg:py-24 px-6 bg-gradient-to-r from-yellow-100 to-green-100"
    >
      {/* Section Title */}
      <motion.h2 
        className="text-4xl font-bold text-center relative text-black"
        initial={{ opacity: 0, y: -30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        About Smart Energy
      </motion.h2>

      {/* Black Line Below Title */}
      <div className="w-20 h-2 bg-black mt-2 rounded-full"></div>

      {/* Content Wrapper */}
      <motion.div 
        className="flex flex-col md:flex-row justify-between items-center px-10 mt-12 w-full max-w-7xl"
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        {/* Left Side - Text */}
        <div className="max-w-5xl text-center md:text-left">
          <h1 
            className={`text-[5rem] text-black sm:text-[5rem] md:text-[5rem] font-bold leading-none ${leagueSpartan.className}`}
          >
            Your <span className="text-green-800">Energy,</span> <br />
            Your <span className="text-green-800">Control</span>
          </h1>
          <p className={`mt-6 text-3xl text-black ${sanchez.className}`}>
            Real-time insights. AI-powered savings.<br />
            Take charge of your home’s power consumption.
          </p>
        </div>

        {/* Right Side - Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          whileInView={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 1 }}
        >
          <Image
            src="/landingpage2.png" 
            alt="Energy Control"
            width={600} 
            height={400} 
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
