"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import "@/styles/globals.css";
import { leagueSpartan, sanchez } from "@/styles/fonts"; 

export default function Chatbot() {
  return (
    <section 
      id="chatbot" 
      className=" flex-1 flex flex-col items-center justify-start py-16 md:py-20 lg:py-24 px-6 bg-gradient-to-r from-yellow-100 to-green-100"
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
          <h1 className={`text-[5rem] sm:text-[5rem] text-black md:text-[5rem] font-bold leading-none ${leagueSpartan.className}`}>
            Smart Energy <br />
            <span className="text-green-800">Chatbot!</span>
          </h1>
          <ul className={`mt-6 text-3xl text-black space-y-4 ${sanchez.className}`}>
            <li>✔ Help & Navigate</li>
            <li>✔ Set Energy Goals & Alerts</li>
            <li>✔ Retrieve Monthly Reports</li>
            <li>✔ Ask About Your Energy Consumption</li>
            <li>✔ Get AI-Powered Energy-Saving Tips</li>
          </ul>
        </div>

        {/* Right Side - Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          whileInView={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 1 }}
        >
          <Image
            src="/landingpage4.png" 
            alt="Chatbot"
            width={500}  
            height={500}  
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
