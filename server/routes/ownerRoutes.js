// Owner dashboard ke protected API routes handle karta hai
import { Router } from 'express';
import { config } from '../config.js';
import { db } from '../lib/firebase.js';
import {
  getAttentionList,
  getChatCustomersList,
  getChatHistoryForPhone,
  getOwnerSummary,
  getTodayAppointments,
} from '../lib/ownerData.js';

const router = Router();

// Header x-owner-pin check karne wala middleware
function requireOwnerPin(req, res, next) {
  const pin = req.headers['x-owner-pin'];
  if (!pin || pin !== config.ownerPin) {
    return res.status(401).json({ error: 'Galat ya missing PIN' });
  }
  next();
}

// Owner login PIN check karta hai
router.post('/owner/login', async (req, res) => {
  const { pin } = req.body;
  const ok = Boolean(pin && pin === config.ownerPin);
  res.status(ok ? 200 : 401).json({ ok });
});

router.use('/owner', requireOwnerPin);

// Dashboard summary counts laata hai
router.get('/owner/summary', async (req, res) => {
  try {
    res.json(await getOwnerSummary());
  } catch (error) {
    res.status(500).json({ error: 'Summary load nahi ho payi' });
  }
});

// Aaj ki appointments laata hai
router.get('/owner/today', async (req, res) => {
  try {
    res.json({ appointments: await getTodayAppointments() });
  } catch (error) {
    res.status(500).json({ error: 'Aaj ki bookings load nahi ho payi' });
  }
});

// Appointment ka status completed ya cancelled update karta hai
router.put('/owner/appointments/:id', async (req, res) => {
  const { status } = req.body;
  if (!['completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    await db.collection('appointments').doc(req.params.id).update({ status });
    res.json({ ok: true, status });
  } catch (error) {
    res.status(500).json({ error: 'Status update nahi ho paya' });
  }
});

// Dhyan dene wale customers ki list laata hai
router.get('/owner/attention', async (req, res) => {
  try {
    res.json({ items: await getAttentionList() });
  } catch (error) {
    res.status(500).json({ error: 'Attention list load nahi ho payi' });
  }
});

// Kisi phone ke saare needsOwner flags false karta hai
router.put('/owner/attention/:phone/resolve', async (req, res) => {
  try {
    const snap = await db.collection('conversations').where('phone', '==', req.params.phone).get();
    const pendingDocs = snap.docs.filter((doc) => doc.data().needsOwner === true);
    await Promise.all(pendingDocs.map((doc) => doc.ref.update({ needsOwner: false })));
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Resolve nahi ho paya' });
  }
});

// Sabhi chat customers list karta hai
router.get('/owner/chats', async (req, res) => {
  try {
    res.json({ chats: await getChatCustomersList() });
  } catch (error) {
    res.status(500).json({ error: 'Chats list load nahi ho payi' });
  }
});

// Ek phone ki poori chat history laata hai
router.get('/owner/chats/:phone', async (req, res) => {
  try {
    res.json(await getChatHistoryForPhone(req.params.phone));
  } catch (error) {
    res.status(500).json({ error: 'Chat history load nahi ho payi' });
  }
});

// Owner ke liye sabhi services (active + inactive) laata hai
router.get('/owner/services', async (req, res) => {
  try {
    const snap = await db.collection('services').get();
    const services = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ services });
  } catch (error) {
    res.status(500).json({ error: 'Services load nahi ho payi' });
  }
});

// Service ka price ya active status update karta hai
router.put('/owner/services/:id', async (req, res) => {
  const updates = {};
  if (req.body.price !== undefined) updates.price = Number(req.body.price);
  if (req.body.active !== undefined) updates.active = Boolean(req.body.active);
  try {
    await db.collection('services').doc(req.params.id).update(updates);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Service update nahi ho payi' });
  }
});

// Nayi service Firestore me add karta hai
router.post('/owner/services', async (req, res) => {
  const { name, category, price, durationMin, description } = req.body;
  if (!name || !category || !price || !durationMin) {
    return res.status(400).json({ error: 'Service ke saare main fields zaroori hain' });
  }
  try {
    const slug = `${name}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newService = {
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      durationMin: Number(durationMin),
      description: String(description || '').trim(),
      active: true,
    };
    await db.collection('services').doc(slug).set(newService);
    res.status(201).json({ service: { id: slug, ...newService } });
  } catch (error) {
    res.status(500).json({ error: 'Nayi service add nahi ho payi' });
  }
});

// Priya AI ko ON ya OFF toggle karta hai
router.put('/owner/ai-toggle', async (req, res) => {
  try {
    const aiEnabled = Boolean(req.body.aiEnabled);
    await db.collection('settings').doc('main').set({ aiEnabled }, { merge: true });
    res.json({ ok: true, aiEnabled });
  } catch (error) {
    res.status(500).json({ error: 'AI toggle update nahi ho paya' });
  }
});

export default router;
