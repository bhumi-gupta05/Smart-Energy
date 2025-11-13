// backend/routes/resetRoutes.js
// added debugging lines (cause this is too annoying)
import express from "express";
import { db, admin } from "../config/firebase.js";

const router = express.Router();

// Middleware: validate password
const validatePasswordInput = (req, res, next) => {
  const { newPassword } = req.body;

  console.log("🔐 Validating new password...");
  if (!newPassword || newPassword.length < 8) {
    console.log("❌ Password too short");
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters"
    });
  }

  console.log("✅ Password length valid");
  next();
};

router.post("/resetpassword", validatePasswordInput, async (req, res) => {
  console.log("🔥 Hit POST /auth/resetpassword");

  const { email, newPassword } = req.body;
  console.log("📥 Request payload received:", { email, newPassword });

  if (!email || !email.includes("@")) {
    console.log("❌ Invalid or missing email");
    return res.status(400).json({
      success: false,
      message: "Valid email is required"
    });
  }

  try {
    // Step 1: Get user by email
    let userRecord;
    try {
      console.log("🔍 Checking Firebase Auth for user...");
      userRecord = await admin.auth().getUserByEmail(email);
      console.log("✅ User found in Auth:", userRecord.uid);
    } catch (authError) {
      console.log("⚠️ Auth lookup error:", authError.code);
      if (authError.code === "auth/user-not-found") {
        console.log("ℹ️ User not found, pretending success for security");
        return res.status(200).json({
          success: true,
          message: "If account exists, password was updated"
        });
      }
      throw authError;
    }

    // Step 2: Update password in Firebase Auth
    console.log("🔑 Updating password in Firebase Auth...");
    await admin.auth().updateUser(userRecord.uid, {
      password: newPassword,
      emailVerified: false
    });
    console.log("✅ Password updated in Firebase Auth");

    // Step 3: Update Firestore
    console.log("🗂️ Looking up user in Firestore...");
    const snapshot = await db.collection("users")
      .where("email", "==", email)
      .limit(1)
      .get();

    if (!snapshot.empty) {
      console.log("📄 Firestore user document found, updating...");
      await snapshot.docs[0].ref.update({
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      });
      console.log("✅ Firestore updated");
    } else {
      console.log("ℹ️ No matching Firestore user document found");
    }

    // Step 4: Log the password change
    console.log("📝 Logging password change...");
    await db.collection("passwordChanges").add({
      userId: userRecord.uid,
      email,
      changedAt: new Date(),
      ip: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });
    console.log("✅ Password change logged");

    return res.status(200).json({
      success: true,
      message: "Password updated successfully"
    });

  } catch (err) {
    console.error("❌ Reset error caught:", err);

    const errorMessage =
      err.code === "auth/weak-password"
        ? "Password is too weak"
        : err.code === "auth/requires-recent-login"
        ? "Requires recent login - please reauthenticate"
        : "Failed to update password";

    return res.status(500).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === "development" ? {
        code: err.code,
        message: err.message
      } : undefined
    });
  }
});

export default router;
