// Firestore par chalne wale parlour assistant tools ki implementation
import { db, Timestamp } from '../lib/firebase.js';
import { formatIstParts, getIstDayBounds, getIstNow, parseFlexibleIst, parseIstDateTime } from '../lib/time.js';
import { countOverlaps, findService, getBookedAppointmentsForDay } from './slotHelpers.js';

// Active services list karta hai, optional category filter ke saath
export async function getServices({ category } = {}) {
  const snapshot = await db.collection('services').get();
  const cleanCategory = String(category || '').trim().toLowerCase();

  const services = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.active !== false)
    .filter((item) => !cleanCategory || item.category.toLowerCase().includes(cleanCategory))
    .map(({ id, name, category: cat, price, durationMin, description }) => ({
      id, name, category: cat, price, durationMin, description,
    }));

  return { services };
}

// Date aur serviceId ke liye 30-min available slots check karta hai
export async function checkAvailableSlots({ date, serviceId }, context) {
  const service = await findService(serviceId);
  if (!service) return { available: false, error: 'Service nahi mili', slots: [] };

  const { settings } = context;
  const { dayName } = getIstDayBounds(date);
  if (settings.closedDay && dayName.toLowerCase() === settings.closedDay.toLowerCase()) {
    return { available: false, reason: `Parlour ${settings.closedDay} ko band rehta hai`, slots: [] };
  }

  const openStart = parseIstDateTime(date, settings.openTime || '10:00');
  const closeEnd = parseIstDateTime(date, settings.closeTime || '20:00');
  const staffCount = Number(settings.staffCount) || 2;
  const durationMs = Number(service.durationMin) * 60000;
  const bookedList = await getBookedAppointmentsForDay(date);
  const { now, dateStr: todayStr } = getIstNow();
  const slots = [];

  for (let cursor = openStart.getTime(); cursor + durationMs <= closeEnd.getTime(); cursor += 30 * 60000) {
    const slotStart = new Date(cursor);
    const slotEnd = new Date(cursor + durationMs);
    // Aaj ke liye beet chuke slots skip karta hai
    if (date === todayStr && slotStart <= now) continue;

    if (countOverlaps(bookedList, slotStart, slotEnd) < staffCount) {
      slots.push(formatIstParts(slotStart).time);
    }
  }

  return { date, serviceId: service.id, serviceName: service.name, price: service.price, durationMin: service.durationMin, slots };
}

// Slot re-check karke appointment book aur customer upsert karta hai
export async function bookAppointment({ name, phone, serviceId, startTime }, context) {
  const service = await findService(serviceId);
  if (!service) return { booked: false, error: 'Service nahi mili' };

  const startDate = parseFlexibleIst(startTime);
  if (Number.isNaN(startDate.getTime())) return { booked: false, error: 'Invalid startTime format' };

  const endDate = new Date(startDate.getTime() + Number(service.durationMin) * 60000);
  const { date, time } = formatIstParts(startDate);
  const { dayName } = getIstDayBounds(date);
  const { settings } = context;

  if (settings.closedDay && dayName.toLowerCase() === settings.closedDay.toLowerCase()) {
    return { booked: false, error: `Parlour ${settings.closedDay} ko band rehta hai` };
  }

  const staffCount = Number(settings.staffCount) || 2;
  const bookedList = await getBookedAppointmentsForDay(date);
  if (countOverlaps(bookedList, startDate, endDate) >= staffCount) {
    return { booked: false, error: 'Ye slot abhi full ho gaya hai, kripya doosra time chunein' };
  }

  const cleanPhone = String(phone || context.phone).trim();
  const cleanName = String(name || context.name || 'Customer').trim();
  const nowTs = Timestamp.now();
  const startTs = Timestamp.fromDate(startDate);

  // Customer ko phone ID se upsert karta hai
  const customerRef = db.collection('customers').doc(cleanPhone);
  const customerSnap = await customerRef.get();
  if (customerSnap.exists) {
    await customerRef.update({ name: cleanName, lastVisit: startTs });
  } else {
    await customerRef.set({ name: cleanName, phone: cleanPhone, lastVisit: startTs, notes: '', createdAt: nowTs });
  }

  const docRef = await db.collection('appointments').add({
    customerPhone: cleanPhone,
    customerName: cleanName,
    serviceId: service.id,
    serviceName: service.name,
    startTime: startTs,
    endTime: Timestamp.fromDate(endDate),
    status: 'booked',
    createdAt: nowTs,
  });

  return { booked: true, appointmentId: docRef.id, serviceName: service.name, price: service.price, date, time };
}

// Phone ke upcoming booked appointments laata hai (JS sort, no composite index)
async function getMyAppointments({ phone }, context) {
  const cleanPhone = String(phone || context.phone).trim();
  const snapshot = await db.collection('appointments').where('customerPhone', '==', cleanPhone).get();
  const now = new Date();

  const appointments = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.status === 'booked' && item.startTime.toDate() >= now)
    .sort((a, b) => a.startTime.toDate() - b.startTime.toDate())
    .map((item) => {
      const parts = formatIstParts(item.startTime.toDate());
      return { id: item.id, serviceName: item.serviceName, date: parts.date, time: parts.time, status: item.status };
    });

  return { appointments };
}

// Sirf usi phone ki appointment cancel karta hai
async function cancelAppointment({ appointmentId, phone }, context) {
  const cleanPhone = String(phone || context.phone).trim();
  const apptRef = db.collection('appointments').doc(appointmentId);
  const snap = await apptRef.get();

  if (!snap.exists || snap.data().customerPhone !== cleanPhone) {
    return { cancelled: false, error: 'Appointment nahi mila ya phone number match nahi hua' };
  }

  await apptRef.update({ status: 'cancelled' });
  return { cancelled: true, appointmentId };
}

// Latest conversation par needsOwner true set karta hai
async function escalateToOwner({ reason }, context) {
  const snap = await db.collection('conversations').where('phone', '==', context.phone).get();
  if (!snap.empty) {
    const latestDoc = snap.docs.sort((a, b) => b.data().createdAt.toMillis() - a.data().createdAt.toMillis())[0];
    await latestDoc.ref.update({ needsOwner: true });
  }
  return { escalated: true, reason };
}

// Tool name ke hisaab se sahi handler chalata hai
export async function executeTool(toolName, args, context) {
  const handlers = {
    get_services: getServices,
    check_available_slots: checkAvailableSlots,
    book_appointment: bookAppointment,
    get_my_appointments: getMyAppointments,
    cancel_appointment: cancelAppointment,
    escalate_to_owner: escalateToOwner,
  };

  const handler = handlers[toolName];
  if (!handler) return { error: `Unknown tool: ${toolName}` };
  return await handler(args, context);
}
