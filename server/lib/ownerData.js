// Owner dashboard ke liye Firestore single-field queries aur data helpers
import { db, Timestamp } from './firebase.js';
import { formatIstParts, getIstDayBounds, getIstNow } from './time.js';
import { loadSettings } from '../ai/slotHelpers.js';

// Summary metrics (aaj ki bookings, naye customers, attention count, aiEnabled) laata hai
export async function getOwnerSummary() {
  const { dateStr } = getIstNow();
  const { dayStart, dayEnd } = getIstDayBounds(dateStr);
  const weekAgo = Timestamp.fromDate(new Date(Date.now() - 7 * 86400000));

  const [todaySnap, newCustSnap, attentionSnap, settings] = await Promise.all([
    db.collection('appointments')
      .where('startTime', '>=', Timestamp.fromDate(dayStart))
      .where('startTime', '<=', Timestamp.fromDate(dayEnd))
      .get(),
    db.collection('customers').where('createdAt', '>=', weekAgo).get(),
    db.collection('conversations').where('needsOwner', '==', true).get(),
    loadSettings(),
  ]);

  const todayBookings = todaySnap.docs.filter((doc) => doc.data().status !== 'cancelled').length;
  const uniquePhones = new Set(attentionSnap.docs.map((doc) => doc.data().phone));

  return {
    todayBookings,
    newCustomersThisWeek: newCustSnap.size,
    needsAttentionCount: uniquePhones.size,
    aiEnabled: settings.aiEnabled !== false,
  };
}

// Aaj ki saari appointments IST time se sort karke service price ke saath laata hai
export async function getTodayAppointments() {
  const { dateStr } = getIstNow();
  const { dayStart, dayEnd } = getIstDayBounds(dateStr);

  const [apptSnap, svcSnap] = await Promise.all([
    db.collection('appointments')
      .where('startTime', '>=', Timestamp.fromDate(dayStart))
      .where('startTime', '<=', Timestamp.fromDate(dayEnd))
      .get(),
    db.collection('services').get(),
  ]);

  const priceMap = {};
  for (const doc of svcSnap.docs) {
    priceMap[doc.id] = doc.data().price;
  }

  return apptSnap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => a.startTime.toMillis() - b.startTime.toMillis())
    .map((item) => ({
      id: item.id,
      time: formatIstParts(item.startTime.toDate()).time,
      customerName: item.customerName,
      customerPhone: item.customerPhone,
      serviceId: item.serviceId,
      serviceName: item.serviceName,
      price: priceMap[item.serviceId] || 0,
      status: item.status,
    }));
}

// Phone ke hisaab se customer naam lookup map banata hai
async function buildCustomerNameMap() {
  const snap = await db.collection('customers').get();
  const map = {};
  for (const doc of snap.docs) {
    map[doc.id] = doc.data().name || 'Customer';
  }
  return map;
}

// Attention zaroori wali latest conversations phone se group karke laata hai
export async function getAttentionList() {
  const [convSnap, nameMap] = await Promise.all([
    db.collection('conversations').where('needsOwner', '==', true).get(),
    buildCustomerNameMap(),
  ]);

  const byPhone = {};
  const sortedDocs = convSnap.docs
    .map((doc) => doc.data())
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());

  for (const item of sortedDocs) {
    if (!byPhone[item.phone]) {
      byPhone[item.phone] = {
        phone: item.phone,
        customerName: nameMap[item.phone] || 'Customer',
        lastMessage: item.message,
        createdAt: item.createdAt.toDate().toISOString(),
      };
    }
  }
  return Object.values(byPhone);
}

// Sabhi chat customers aur unka last message time laata hai
export async function getChatCustomersList() {
  const [convSnap, nameMap] = await Promise.all([
    db.collection('conversations').get(),
    buildCustomerNameMap(),
  ]);

  const byPhone = {};
  const sortedDocs = convSnap.docs
    .map((doc) => doc.data())
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());

  for (const item of sortedDocs) {
    if (!byPhone[item.phone]) {
      const parts = formatIstParts(item.createdAt.toDate());
      byPhone[item.phone] = {
        phone: item.phone,
        customerName: nameMap[item.phone] || 'Customer',
        lastMessage: item.message,
        lastMessageTime: `${parts.date} ${parts.time}`,
        needsOwner: Boolean(item.needsOwner),
      };
    } else if (item.needsOwner) {
      byPhone[item.phone].needsOwner = true;
    }
  }
  return Object.values(byPhone);
}

// Ek phone ki poori chat history time ke hisaab se sort karke laata hai
export async function getChatHistoryForPhone(phone) {
  const [convSnap, custSnap] = await Promise.all([
    db.collection('conversations').where('phone', '==', phone).get(),
    db.collection('customers').doc(phone).get(),
  ]);

  const messages = convSnap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
    .map((item) => ({
      id: item.id,
      role: item.role,
      message: item.message,
      needsOwner: Boolean(item.needsOwner),
      time: formatIstParts(item.createdAt.toDate()).time,
    }));

  return {
    phone,
    customerName: custSnap.exists ? custSnap.data().name : 'Customer',
    messages,
  };
}
