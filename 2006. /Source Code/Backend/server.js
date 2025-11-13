// server.js
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";

// ✅ Changed default port to 3001 to match frontend .env.local
const port = process.env.PORT || 3001;
const host = process.env.HOST || "localhost";

// Check for required environment variables
const requiredEnv = ["EMAIL_USER", "EMAIL_PASS"];
requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`⚠️ Warning: Missing environment variable: ${key}`);
  }
});

const startServer = async (initialPort) => {
  let currentPort = initialPort;
  const maxAttempts = 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const server = app.listen(currentPort, host, () => {
        console.log(`✅ Server running on http://${host}:${currentPort}`);
        console.log("📝 Environment Configuration:");
        console.log(`- PORT: ${currentPort}`);
        console.log(`- NODE_ENV: ${process.env.NODE_ENV || "development"}`);
        console.log(`- FRONTEND_URL: ${process.env.FRONTEND_URL || "http://localhost:3000"}`);
      });

      server.on("error", (error) => {
        console.error("❌ Server runtime error:", error);
      });

      return server;
    } catch (error) {
      if (error.code === "EADDRINUSE") {
        console.log(`⚠️ Port ${currentPort} in use. Retrying with ${currentPort + 1}...`);
        currentPort++;
      } else {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
      }
    }
  }

  console.error(`❌ All ${maxAttempts} attempts failed. No available port.`);
  process.exit(1);
};

startServer(port).catch((error) => {
  console.error("❌ Uncaught startup error:", error);
  process.exit(1);
});
