"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

const images = [
  { src: "/sample1.png", alt: "Wind Turbine" },
  { src: "/sample2.png", alt: "Planting Trees" },
  { src: "/sample3.png", alt: "Solar Panels" }
];

export default function CTA() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000); // Change image every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <section className="relative w-full py-16 flex justify-center items-center bg-gradient-to-r from-yellow-100 to-green-100">
        {/* Frosted Glass Container - Smaller Width */}
        <div className="relative bg-white/20 backdrop-blur-lg text-black py-12 px-8 rounded-2xl shadow-lg w-full max-w-7xl flex flex-col justify-between">
          
          {/* Top Content - Heading & Button */}
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 text-center md:text-left">
              <h2 className="text-4xl md:text-7xl font-bold leading-tight">
                Join us in building a <br /> greener future.
              </h2>
              <button className="mt-6 bg-white text-black px-6 py-3 text-lg font-semibold rounded-full shadow-md hover:bg-gray-200 transition">
                Let’s Save The World
              </button>
            </div>

            {/* Right Content - Rotating Images */}
            <div className="md:w-1/2 flex justify-center mt-8 md:mt-0 space-x-4">
              {images.map((image, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: currentImageIndex === index ? 1 : 0.3 }}
                  transition={{ duration: 0.7 }}
                  className="rounded-2xl overflow-hidden"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={180}
                    height={180}
                    className="rounded-2xl shadow-lg"
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Footer Badges - Inside the Box */}
          <div className="flex flex-wrap justify-between text-lg text-black w-full gap-6 mt-6">
            <p className="flex items-center space-x-2">🌿 Be part of the change</p>
            <p className="flex items-center space-x-2">🌿 Get involved</p>
            <p className="flex items-center space-x-2">🌿 Stay connected</p>
            <p className="flex items-center space-x-2">🌿 Act now</p>
            <p className="flex items-center space-x-2">🌿 Make world green</p>
          </div>
        </div>
      </section>
    </>
  );
}
