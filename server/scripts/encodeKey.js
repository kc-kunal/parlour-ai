// firebase-key.json ko base64 string me print karta hai Render env var ke liye
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// server/firebase-key.json file ko padh kar base64 banata hai
function encodeFirebaseKey() {
  const keyPath = path.resolve(__dirname, '../firebase-key.json');
  if (!fs.existsSync(keyPath)) {
    console.error('server/firebase-key.json file nahi mili.');
    process.exit(1);
  }

  const rawBuffer = fs.readFileSync(keyPath);
  console.log(rawBuffer.toString('base64'));
}

encodeFirebaseKey();
