// Demo ke liye appointments, customers aur conversations reset karke fresh data dalta hai
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { db, Timestamp } from '../lib/firebase.js';
import { formatIstParts, parseIstDateTime } from '../lib/time.js';

// Kisi collection ke saare documents delete karta hai
async function clearCollection(collectionName) {
  const snap = await db.collection(collectionName).get();
  await Promise.all(snap.docs.map((doc) => doc.ref.delete()));
  console.log(`${collectionName}: ${snap.size} docs deleted.`);
}

// Customer aur appointment ko Firestore me save karta hai
async function saveDemoBooking({ name, phone, serviceId, serviceName, durationMin, date, time }) {
  const startDate = parseIstDateTime(date, time);
  const endDate = new Date(startDate.getTime() + durationMin * 60000);
  const startTs = Timestamp.fromDate(startDate);
  const nowTs = Timestamp.now();

  await db.collection('customers').doc(phone).set({
    name,
    phone,
    lastVisit: startTs,
    notes: '',
    createdAt: nowTs,
  });

  await db.collection('appointments').add({
    customerPhone: phone,
    customerName: name,
    serviceId,
    serviceName,
    startTime: startTs,
    endTime: Timestamp.fromDate(endDate),
    status: 'booked',
    createdAt: nowTs,
  });
}

// Confirmation lekar Firestore demo state reset karta hai
async function runResetDemo() {
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question('Yeh saare appointments, customers aur chats delete karega. Type "yes" to confirm: ');
  rl.close();

  if (answer.trim().toLowerCase() !== 'yes') {
    console.log('Reset cancelled.');
    process.exit(0);
  }

  await clearCollection('appointments');
  await clearCollection('customers');
  await clearCollection('conversations');

  const todayStr = formatIstParts(new Date()).date;
  const tomorrowStr = formatIstParts(new Date(Date.now() + 86400000)).date;

  // Aaj ke 4 aur kal ke 2 realistic demo bookings
  const demoBookings = [
    { name: 'Ananya Verma', phone: '9826011101', serviceId: 'gold-facial', serviceName: 'Gold Facial', durationMin: 60, date: todayStr, time: '11:00' },
    { name: 'Neha Gupta', phone: '9826011102', serviceId: 'hair-spa', serviceName: 'Hair Spa', durationMin: 45, date: todayStr, time: '12:30' },
    { name: 'Pooja Sharma', phone: '9826011103', serviceId: 'eyebrows-threading', serviceName: 'Eyebrows Threading', durationMin: 10, date: todayStr, time: '15:00' },
    { name: 'Kavita Patel', phone: '9826011104', serviceId: 'party-makeup', serviceName: 'Party Makeup', durationMin: 75, date: todayStr, time: '17:30' },
    { name: 'Meera Joshi', phone: '9826011105', serviceId: 'fruit-facial', serviceName: 'Fruit Facial', durationMin: 45, date: tomorrowStr, time: '11:30' },
    { name: 'Ritu Singh', phone: '9826011106', serviceId: 'keratin-treatment', serviceName: 'Keratin Treatment', durationMin: 150, date: tomorrowStr, time: '16:00' },
  ];

  for (const booking of demoBookings) {
    await saveDemoBooking(booking);
  }

  // 1 escalated bridal conversation add karta hai
  const nowTs = Timestamp.now();
  await db.collection('customers').doc('9826011107').set({
    name: 'Shruti Tiwari',
    phone: '9826011107',
    lastVisit: nowTs,
    notes: 'Bridal inquiry',
    createdAt: nowTs,
  });

  await db.collection('conversations').add({
    phone: '9826011107',
    role: 'user',
    message: 'Bridal package ke baare me baat karni hai',
    needsOwner: true,
    createdAt: nowTs,
  });

  await db.collection('conversations').add({
    phone: '9826011107',
    role: 'assistant',
    message: 'Bilkul Shruti ji! Bridal package ke liye main abhi didi ko inform karti hoon, woh aapse jaldi baat karengi ✨',
    needsOwner: true,
    createdAt: Timestamp.fromMillis(Date.now() + 1000),
  });

  console.log('Demo data reset complete (4 today + 2 tomorrow bookings + 1 escalated chat).');
  process.exit(0);
}

runResetDemo();
