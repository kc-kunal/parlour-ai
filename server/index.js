// Main Express server jo API routes aur production me client/dist serve karta hai
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import healthRoutes from './routes/healthRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import ownerRoutes from './routes/ownerRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS aur JSON body parsing enable karta hai
app.use(cors());
app.use(express.json());

// Saare backend API routes mount karta hai
app.use('/api', healthRoutes);
app.use('/api', publicRoutes);
app.use('/api', chatRoutes);
app.use('/api', bookingRoutes);
app.use('/api', ownerRoutes);

// Production mode me built React app client/dist se serve karta hai
if (process.env.NODE_ENV === 'production') {
  const clientDistPath = path.resolve(__dirname, '../client/dist');
  app.use(express.static(clientDistPath));

  // Non-/api routes ke liye React index.html bhejta hai (refresh support)
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route nahi mila' });
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Express server ko configured port par start karta hai
app.listen(config.port, () => {
  console.log(`${config.parlourName} server running on port ${config.port}`);
});
