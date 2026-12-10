// Customer booking UI ke liye public REST routes (tools.js reuse karke)
import { Router } from 'express';
import { config } from '../config.js';
import { getIstNow } from '../lib/time.js';
import { loadSettings } from '../ai/slotHelpers.js';
import { bookAppointment, checkAvailableSlots, getServices } from '../ai/tools.js';

const router = Router();

// Active parlour services list return karta hai
router.get('/services', async (req, res) => {
  try {
    const result = await getServices({ category: req.query.category });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Services load nahi ho payi, kripya dobara try karein.' });
  }
});

// Kisi date aur serviceId ke available slots return karta hai
router.get('/slots', async (req, res) => {
  try {
    const { date, serviceId } = req.query;
    if (!date || !serviceId) {
      return res.status(400).json({ error: 'Date aur serviceId zaroori hai.' });
    }

    const settings = await loadSettings();
    const result = await checkAvailableSlots({ date, serviceId }, { settings });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Slots check nahi ho paye, thodi der me try karein.' });
  }
});

// Customer appointment book karta hai tools.js ki logic reuse karke
router.post('/book', async (req, res) => {
  try {
    const { name, phone, serviceId, startTime } = req.body;
    if (!name || !phone || !serviceId || !startTime) {
      return res.status(400).json({ error: 'Naam, phone, service aur time zaroori hai.' });
    }

    const settings = await loadSettings();
    const result = await bookAppointment(
      { name, phone, serviceId, startTime },
      { settings, phone, name }
    );

    if (!result.booked) {
      return res.status(400).json({ error: result.error || 'Booking fail ho gayi.' });
    }
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Booking save nahi ho payi, dobara try karein.' });
  }
});

// Parlour public settings aur Asia/Kolkata ke hisaab se isOpenNow return karta hai
router.get('/settings/public', async (req, res) => {
  try {
    const settings = await loadSettings();
    const openTime = settings.openTime || '10:00';
    const closeTime = settings.closeTime || '20:00';
    const closedDay = settings.closedDay || 'Tuesday';
    const { timeStr, dayName } = getIstNow();

    const isClosedDay = dayName.toLowerCase() === closedDay.toLowerCase();
    const isWithinHours = timeStr >= openTime && timeStr < closeTime;
    const isOpenNow = !isClosedDay && isWithinHours;

    res.json({
      parlourName: settings.parlourName || config.parlourName,
      openTime,
      closeTime,
      closedDay,
      address: settings.address || '',
      ownerPhone: config.ownerPhone,
      isOpenNow,
    });
  } catch (error) {
    res.status(500).json({ error: 'Parlour settings load nahi ho payi.' });
  }
});

export default router;
