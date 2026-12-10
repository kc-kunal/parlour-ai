// Service lookup, settings load aur slot overlap check karne ke helper functions
import { config } from '../config.js';
import { db, Timestamp } from '../lib/firebase.js';
import { getIstDayBounds } from '../lib/time.js';

// Firestore se settings/main document laata hai
export async function loadSettings() {
  const snap = await db.collection('settings').doc('main').get();
  if (snap.exists) {
    return snap.data();
  }
  return {
    parlourName: config.parlourName,
    openTime: '10:00',
    closeTime: '20:00',
    closedDay: 'Tuesday',
    staffCount: 2,
    address: 'Arera Colony, Bhopal, Madhya Pradesh',
    aiEnabled: true,
  };
}

// Service ko ID ya naam se Firestore me dhundhta hai
export async function findService(serviceIdOrName) {
  const directSnap = await db.collection('services').doc(String(serviceIdOrName)).get();
  if (directSnap.exists) {
    return { id: directSnap.id, ...directSnap.data() };
  }

  const allSnap = await db.collection('services').get();
  const target = String(serviceIdOrName || '').trim().toLowerCase();
  const matched = allSnap.docs.find((doc) => doc.data().name.toLowerCase() === target);
  return matched ? { id: matched.id, ...matched.data() } : null;
}

// Din ke booked appointments ko sirf startTime range se laata hai (no composite index)
export async function getBookedAppointmentsForDay(dateStr) {
  const { dayStart, dayEnd } = getIstDayBounds(dateStr);
  const snapshot = await db
    .collection('appointments')
    .where('startTime', '>=', Timestamp.fromDate(dayStart))
    .where('startTime', '<=', Timestamp.fromDate(dayEnd))
    .get();

  return snapshot.docs
    .map((doc) => doc.data())
    .filter((item) => item.status === 'booked');
}

// Kisi slot ke saath kitne booked appointments overlap karte hain ginta hai
export function countOverlaps(bookedList, slotStart, slotEnd) {
  return bookedList.filter((appt) => {
    const apptStart = appt.startTime.toDate();
    const apptEnd = appt.endTime.toDate();
    return slotStart < apptEnd && slotEnd > apptStart;
  }).length;
}
