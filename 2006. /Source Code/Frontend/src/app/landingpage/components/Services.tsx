"use client";

import { motion } from "framer-motion";
import "@/styles/globals.css";
import { leagueSpartan, sanchez } from "@/styles/fonts"; 

export default function Services() {
  return (
    <section 
      id="services" 
      className=" flex-1 flex flex-col items-center justify-start py-16 md:py-20 lg:py-24 px-6 bg-gradient-to-r from-yellow-100 to-green-100"
    >
    

      {/* Right Side - Text */}
      <motion.div 
        className="md:w-1/2 text-center md:text-left px-10"
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className={`text-[5rem] sm:text-[5rem] md:text-[5rem] text-black font-bold leading-none ${leagueSpartan.className}`}>
         Services: 
        </h1>
        <ul className={`mt-6 text-3xl text-black space-y-4 ${sanchez.className}`}>
          <li>✔ Receive personalized energy-saving tips based on your usage</li>
          <li>✔ Monitor your home's energy consumption in real-time</li>
          <li>✔ Set custom energy usage goals and track your progress</li>
          <li>✔ Compare your energy usage with other homes in your region</li>
        </ul>
      </motion.div>
    </section>
  );
}
