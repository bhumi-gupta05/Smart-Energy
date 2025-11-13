import express from 'express';
import { db } from '../config/firebase.js'; 

const router = express.Router();

// GET /test/firestore
router.get('/firestore', async (req, res) => {
  try {
    const testRef = db.collection('test').doc('check');

    // Write data
    await testRef.set({
      connected: true,
      time: new Date().toISOString(),
    });

    // Read data back
    const doc = await testRef.get();
    res.json({ message: 'Success!', data: doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
