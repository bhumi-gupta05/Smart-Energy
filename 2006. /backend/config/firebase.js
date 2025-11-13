// backend/config/firebase.js
import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Environment check
if (!process.env.NODE_ENV) {
  console.warn("⚠️ NODE_ENV not set - assuming development environment");
}

// Get current module path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to service account
const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

if (!fs.existsSync(serviceAccountPath)) {
  throw new Error("❌ Firebase service account key not found at: " + serviceAccountPath);
}

let db;
try {
  const serviceAccountRaw = fs.readFileSync(serviceAccountPath, "utf-8");
  const serviceAccount = JSON.parse(serviceAccountRaw);

  // Validate required fields
  const requiredFields = [
    "type", "project_id", "private_key_id", 
    "private_key", "client_email", "client_id"
  ];
  for (const field of requiredFields) {
    if (!serviceAccount[field]) {
      throw new Error(`❌ Missing required field in service account: ${field}`);
    }
  }

  // Initialize Admin SDK if not already initialized
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        ...serviceAccount,
        private_key: serviceAccount.private_key.replace(/\\n/g, "\n"), 
      }),
      databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`,
    });
    console.log("✅ Firebase Admin initialized");
  }

  // Init Firestore
  db = admin.firestore();

  if (process.env.NODE_ENV === "development") {
    db.settings({ ignoreUndefinedProperties: true });
    console.log("🧪 Firestore running in development mode");
  }

  // for debugging
  admin.auth().listUsers(1)
    .then(() => console.log("✅ Firebase Auth connected"))
    .catch(err => console.warn("⚠️ Firebase Auth connection test failed:", err.message));

} catch (error) {
  console.error("🔥 Failed to initialize Firebase Admin:", error.message);
  process.exit(1);
}

export { db, admin };
