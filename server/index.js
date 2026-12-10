// Main Express server jo API routes aur agar built ho to client/dist serve karta hai
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import './config.js';
import healthRoutes from './routes/healthRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import ownerRoutes from './routes/ownerRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

// CORS aur JSON body parsing enable karta hai
app.use(cors());
app.use(express.json());

// Saare backend API routes mount karta hai
app.use('/api', healthRoutes);
app.use('/api', publicRoutes);
app.use('/api', chatRoutes);
app.use('/api', bookingRoutes);
app.use('/api', ownerRoutes);

const clientDistPath = path.resolve(__dirname, '../client/dist');
const indexHtmlPath = path.join(clientDistPath, 'index.html');

// Production me client/dist/index.html maujood ho tabhi frontend serve karta hai
if (process.env.NODE_ENV === 'production' && fs.existsSync(indexHtmlPath)) {
  app.use(express.static(clientDistPath));

  // Non-/api routes ke liye React index.html bhejta hai (refresh support)
  app.get('*', async (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route nahi mila' });
    }
    res.sendFile(indexHtmlPath);
  });
} else {
  // Sirf API chal rahi ho to root route par JSON status deta hai
  app.get('/', async (req, res) => {
    res.json({ ok: true, message: 'Parlour AI API chal rahi hai' });
  });
}

// Express server ko process.env.PORT ya fallback 5000 par start karta hai
app.listen(port, () => {
  console.log(`Parlour AI server running on port ${port}`);
});
