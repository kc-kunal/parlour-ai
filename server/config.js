// Environment variables load karke server config export karta hai
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Pehle server/.env aur phir root/.env se env vars load karta hai
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
  firebaseServiceAccountBase64: process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 || '',
  ownerPin: process.env.OWNER_PIN || '1234',
  ownerPhone: process.env.OWNER_PHONE || '',
  parlourName: process.env.PARLOUR_NAME || 'Parlour AI',
  port: Number(process.env.PORT) || 5000,
};
