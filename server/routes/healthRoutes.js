// Server health check aur public parlour config routes handle karta hai
import { Router } from 'express';
import { config } from '../config.js';
import { db } from '../lib/firebase.js';

const router = Router();

// Server aur Firestore services count check karne ke liye route
router.get('/health', async (req, res) => {
  try {
    const countSnapshot = await db.collection('services').count().get();
    const servicesCount = countSnapshot.data().count;

    res.json({
      ok: true,
      parlourName: config.parlourName,
      servicesCount,
      hasGeminiKey: Boolean(config.geminiApiKey),
    });
  } catch (error) {
    console.error('Firestore health check error:', error.message);
    res.status(500).json({ ok: false, error: 'Firestore health check fail ho gaya' });
  }
});

// Client app ke liye public parlour details bhejta hai
router.get('/config', async (req, res) => {
  res.json({
    parlourName: config.parlourName,
    ownerPhone: config.ownerPhone,
  });
});

export default router;
