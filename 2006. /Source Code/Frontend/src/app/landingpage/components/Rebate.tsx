"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import "@/styles/globals.css";
import { leagueSpartan, sanchez } from "@/styles/fonts"; 

export default function Rebate() {
  return (
    <section 
      id="rebate" 
      className=" flex-1 flex flex-col items-center justify-center py-16 md:py-20 lg:py-24 px-6 bg-gradient-to-r from-yellow-100 to-green-100"
    >
      {/* Content Wrapper */}
      <motion.div 
        className="flex flex-col md:flex-row justify-between items-center px-10 mt-8 w-full max-w-6xl"
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        {/* Left Side - Text */}
        <div className="max-w-xl text-center md:text-left">
          <h1 className={`text-[5rem] sm:text-[5rem] text-black md:text-[5rem] font-bold text-black leading-none ${leagueSpartan.className}`}>
            Save <span className="text-green-800">Energy</span>, <br />
            Earn <span className="text-green-800">Rewards!</span>
          </h1>
          <ul className={`mt-6 text-3xl text-black space-y-4 ${sanchez.className}`}>
            <li>✔ Vouchers for Grab, Foodpanda, Shopee</li>
            <li>✔ Exclusive energy-saving discounts</li>
          </ul>
        </div>

        {/* Right Side - Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          whileInView={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 1 }}
        >
          <Image
            src="/landingpage6.png" 
            alt="Energy Rewards"
            width={500}  
            height={500}  
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
