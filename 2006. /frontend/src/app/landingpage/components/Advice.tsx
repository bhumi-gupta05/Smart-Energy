"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import "@/styles/globals.css";
import { leagueSpartan, sanchez } from "@/styles/fonts"; 

export default function Advice() {
  return (
    <section 
    id="advice" 
      className=" flex-1 flex flex-col md:flex-row items-center justify-start py-16 md:py-20 lg:py-24 px-6 bg-gradient-to-r from-yellow-100 to-green-100"
    >
      {/* Left Side - Image */}
      <motion.div 
        className="md:w-1/2 flex justify-center"
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <Image
          src="/landingpage5.png" 
          alt="Weather Advice"
          width={600}  
          height={400}  
        />
      </motion.div>

      {/* Right Side - Text */}
      <motion.div 
        className="md:w-1/2 text-black text-center md:text-left"
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className={`text-[5rem] sm:text-[5rem] md:text-[5rem] text-black font-bold leading-none ${leagueSpartan.className}`}>
          Get <span className="text-green-800">Advice</span> <br />
          Based on <span className="text-green-800">Weather!</span>
        </h1>
        <p className={`mt-6 text-3xl text-gray-700 ${sanchez.className}`}>
          Understand how temperature & humidity affect your consumption.
        </p>
        <ul className={`mt-6 text-3xl text-black space-y-4 ${sanchez.className}`}>
          <li>✔ Weather Insights – Adapt based on climate changes</li>
          <li>✔ Usage Alerts – Get notified of sudden spikes</li>
        </ul>
      </motion.div>
    </section>
  );
}
