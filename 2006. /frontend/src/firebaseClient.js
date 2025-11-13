// frontend/src/firebaseClient.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'; 

const firebaseConfig = {
  apiKey: "AIzaSyBuSSUHX4fGv4YgrdWFYsCsCGeG_VBHMS8",
  authDomain: "smart-energy-database-a4-cbd3c.firebaseapp.com",
  projectId: "smart-energy-database-a4-cbd3c",
  storageBucket: "smart-energy-database-a4-cbd3c.appspot.com", 
  messagingSenderId: "891023838436",
  appId: "1:891023838436:web:08f1a102a9cb5a9489b0f1",
  measurementId: "G-46BDM74MV0"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app); 

export { auth, db }; 
