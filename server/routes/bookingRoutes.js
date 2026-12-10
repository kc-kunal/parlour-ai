// Appointment bookings aur owner PIN verification routes handle karta hai
import { Router } from 'express';
import { config } from '../config.js';
import { db, Timestamp } from '../lib/firebase.js';

const router = Router();

// Date aur time string ko startTime aur endTime Timestamps me badalta hai
function buildSlotTimestamps(dateStr, timeStr, durationMin = 45) {
  const startDate = new Date(`${dateStr}T${timeStr}:00`);
  const endDate = new Date(startDate.getTime() + durationMin * 60000);
  return {
    startTime: Timestamp.fromDate(startDate),
    endTime: Timestamp.fromDate(endDate),
  };
}

// Firestore appointment doc ko frontend format me convert karta hai
function formatAppointmentDoc(doc) {
  const data = doc.data();
  const startDate = data.startTime ? data.startTime.toDate() : new Date();
  return {
    id: doc.id,
    customerName: data.customerName,
    phone: data.customerPhone,
    service: data.serviceName,
    serviceId: data.serviceId,
    status: data.status,
    date: startDate.toISOString().slice(0, 10),
    time: startDate.toTimeString().slice(0, 5),
  };
}

// Owner dashboard PIN verify karne ka route
router.post('/owner/verify', async (req, res) => {
  const { pin } = req.body;
  if (!pin || pin !== config.ownerPin) {
    return res.status(401).json({ ok: false, error: 'Invalid PIN' });
  }
  res.json({ ok: true });
});

// Owner ke liye saari appointments Firestore se laata hai
router.get('/bookings', async (req, res) => {
  const pin = req.headers['x-owner-pin'];
  if (pin !== config.ownerPin) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const snapshot = await db
      .collection('appointments')
      .orderBy('startTime', 'desc')
      .get();
    const bookings = snapshot.docs.map(formatAppointmentDoc);
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ error: 'Bookings fetch nahi ho payi' });
  }
});

// Nayi customer appointment aur customer record Firestore me save karta hai
router.post('/bookings', async (req, res) => {
  const { customerName, phone, service, serviceId, date, time } = req.body;
  if (!customerName || !phone || !service || !date || !time) {
    return res.status(400).json({ error: 'Saare booking fields bharna zaroori hai' });
  }

  try {
    const cleanPhone = phone.trim();
    const cleanName = customerName.trim();
    const { startTime, endTime } = buildSlotTimestamps(date, time);
    const now = Timestamp.now();

    // Customer document ko phone ID se save ya update karta hai
    const customerRef = db.collection('customers').doc(cleanPhone);
    const customerSnap = await customerRef.get();
    if (customerSnap.exists) {
      await customerRef.update({ name: cleanName, lastVisit: startTime });
    } else {
      await customerRef.set({
        name: cleanName,
        phone: cleanPhone,
        lastVisit: startTime,
        notes: '',
        createdAt: now,
      });
    }

    const appointmentData = {
      customerPhone: cleanPhone,
      customerName: cleanName,
      serviceId: serviceId || service.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      serviceName: service,
      startTime,
      endTime,
      status: 'booked',
      createdAt: now,
    };

    const docRef = await db.collection('appointments').add(appointmentData);
    res.status(201).json({
      booking: {
        id: docRef.id,
        customerName: cleanName,
        phone: cleanPhone,
        service,
        date,
        time,
        status: 'booked',
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Booking save nahi ho payi' });
  }
});

export default router;
