// Firestore me 20 parlour services aur settings/main document seed karta hai
import { config } from '../config.js';
import { db } from '../lib/firebase.js';
import { defaultServices } from './seedData.js';

// Settings collection me main document add ya update karta hai bina overwrite kiye
async function seedSettings() {
  const settingsRef = db.collection('settings').doc('main');
  const existing = await settingsRef.get();

  if (existing.exists) {
    // Agar staffCount pehle se nahi hai to default 2 add karta hai
    if (existing.data().staffCount === undefined) {
      await settingsRef.update({ staffCount: 2 });
      console.log('settings/main me staffCount: 2 add kiya.');
    } else {
      console.log('settings/main pehle se maujood hai, skip kiya.');
    }
    return;
  }

  await settingsRef.set({
    parlourName: config.parlourName,
    openTime: '10:00',
    closeTime: '20:00',
    closedDay: 'Tuesday',
    staffCount: 2,
    address: 'Arera Colony, Bhopal, Madhya Pradesh',
    aiEnabled: true,
  });
  console.log('settings/main document create ho gaya.');
}

// 20 services bina duplicate banaye Firestore me add karta hai
async function seedServices() {
  let addedCount = 0;

  for (const service of defaultServices) {
    const { id, ...serviceData } = service;
    const serviceRef = db.collection('services').doc(id);
    const existing = await serviceRef.get();

    // Duplicate avoid karne ke liye sirf naye documents hi write karta hai
    if (!existing.exists) {
      await serviceRef.set(serviceData);
      addedCount += 1;
    }
  }

  console.log(`${addedCount} naye services add hue (total ${defaultServices.length} checked).`);
}

// Poora seed process run karta hai
async function runSeed() {
  try {
    await seedSettings();
    await seedServices();
    console.log('Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seed fail ho gaya:', error.message);
    process.exit(1);
  }
}

runSeed();
