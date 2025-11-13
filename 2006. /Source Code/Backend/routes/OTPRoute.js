// backend/routes/otpRoutes.js
import express from "express";
import { db } from "../config/firebase.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config(); 

const router = express.Router();

console.log("📧 EMAIL_USER:", process.env.EMAIL_USER);
console.log("🔑 EMAIL_PASS:", process.env.EMAIL_PASS ? "✅ Exists" : "❌ Missing");

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.post("/test", (req, res) => {
  res.json({ message: "✅ OTP route is working!" });
});

router.post("/request-otp", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: "❌ Email is required." });
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

  try {
    // 🧾 Save OTP to Firestore
    await db.collection("otpCodes").doc(email).set({ otp, expiresAt });

    // 📤 Send email
    await transporter.sendMail({
      from: `"Smart Energy Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code",
      html: `
        <h3>🔐 Smart Energy - One-Time Password</h3>
        <p>Your OTP code is: <b>${otp}</b></p>
        <p>This code will expire in 5 minutes.</p>
        <br />
        <p>If you did not request this, please ignore this email.</p>
      `,
    });

    res.status(200).json({ success: true, message: "✅ OTP sent successfully." });
  } catch (err) {
    console.error("❌ OTP error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please check email configuration or try again.",
      error: err.message,
    });
  }
});

export default router;
