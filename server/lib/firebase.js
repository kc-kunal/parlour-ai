// Firebase Admin SDK initialize karke Firestore db export karta hai
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { config } from '../config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base64 env var ya local JSON file se Firebase credentials load karta hai
function loadServiceAccount() {
  if (config.firebaseServiceAccountBase64) {
    const decodedJson = Buffer.from(config.firebaseServiceAccountBase64, 'base64').toString('utf8');
    return JSON.parse(decodedJson);
  }

  const credPath = config.googleApplicationCredentials;
  if (!credPath) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_BASE64 ya GOOGLE_APPLICATION_CREDENTIALS missing hai');
  }

  // Agar path relative hai to server folder ke hisaab se resolve karta hai
  const serverRelativePath = path.resolve(__dirname, '..', credPath);
  const cwdRelativePath = path.resolve(process.cwd(), credPath);
  const resolvedPath = fs.existsSync(serverRelativePath) ? serverRelativePath : cwdRelativePath;

  const rawJson = fs.readFileSync(resolvedPath, 'utf8');
  return JSON.parse(rawJson);
}

// Sirf ek baar Firebase app initialize karta hai
if (getApps().length === 0) {
  const serviceAccount = loadServiceAccount();
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();

export { db, Timestamp };
