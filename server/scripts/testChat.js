// POST /api/chat endpoint ko 6 real customer messages bhej kar test karta hai
import { config } from '../config.js';

const testMessages = [
  'hi',
  'threading kitne ki hai',
  'kal shaam 5 baje gold facial book karna hai',
  'haan confirm karo',
  'mere appointments dikhao',
  'pichli baar facial se rash ho gaya tha',
];

// Ek message POST /api/chat par bhej kar reply print karta hai
async function sendOneMessage(message) {
  const url = `http://localhost:${config.port}/api/chat`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: '9999999999',
      name: 'Riya',
      message,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from /api/chat`);
  }

  return await response.json();
}

// Saare 6 test messages sequence me chalata hai
async function runChatTest() {
  try {
    for (const msg of testMessages) {
      console.log(`\nUser: ${msg}`);
      const data = await sendOneMessage(msg);
      console.log(`Priya: ${data.reply}`);
      if (data.needsOwner) {
        console.log('[needsOwner: true]');
      }
    }
    process.exit(0);
  } catch (error) {
    console.error('Test failed (ensure server is running):', error.message);
    process.exit(1);
  }
}

runChatTest();
