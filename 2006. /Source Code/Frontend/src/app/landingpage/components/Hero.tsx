"use client";

import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar"; 
import { leagueSpartan, sanchez, poppins } from "@/styles/fonts"; 
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <>
      <section id="home" 
        className="flex flex-col md:flex-row items-center justify-between py-24 md:py-28 lg:py-32 px-8 bg-gradient-to-r from-yellow-100 to-green-100"
      >
        {/* Left Side - Adjusted Padding */}
        <motion.div 
          className="md:w-[55%] text-center md:text-left pl-6 md:pl-12 lg:pl-16"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          {/* Small Subtitle */}
          <motion.p 
            className="text-lg sm:text-xl md:text-4xl text-gray-600 uppercase tracking-wide mb-5"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            Smart Energy Solutions
          </motion.p>

          <motion.h1 
            className={`text-[3.5rem] sm:text-[5rem] md:text-[6rem] lg:text-[10rem] font-bold text-black leading-[0.9] ${leagueSpartan.className}`}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Powering a <br />
            <span className="text-green-800">Sustainable Future</span>
          </motion.h1>
          
          <motion.p 
            className={`text-xl sm:text-2xl md:text-3xl lg:text-4xl mt-8 text-gray-700 ${sanchez.className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Join us in creating a smarter and greener world.
          </motion.p>
          
          <motion.div 
            className="mt-10 flex flex-col sm:flex-row space-y-6 sm:space-y-0 sm:space-x-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link href="/auth/signup">
              <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className={`bg-black text-white px-10 py-5 text-xl sm:text-2xl md:text-2xl rounded-lg hover:bg-gray-900 ${poppins.className}`}
              >
                Get Started
              </motion.button>
            </Link>
            
            <a href="#about">
              <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className={`border-2 border-black text-black px-10 py-5 text-xl sm:text-2xl md:text-2xl rounded-lg hover:bg-white transition duration-200 ${poppins.className}`}
              >
                Read More
              </motion.button>
            </a>
          </motion.div>
        </motion.div>

        {/* Right Side - Adjusted Image */}
        <motion.div 
          className="md:w-[45%] flex justify-center"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.8 }}
        >
          <Image 
            src="/landingpage1.png"
            alt="Sustainable City" 
            width={1400}  
            height={900} 
            priority 
            className="w-full max-w-[750px] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1200px] h-auto"
          />
        </motion.div>
      </section>
    </>
  );
}
