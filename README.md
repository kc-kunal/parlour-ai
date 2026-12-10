# Parlour AI

Mobile-first AI receptionist, appointment booking PWA, and owner dashboard for Indian beauty parlours.

## Local Setup

1. Install dependencies in root, `client`, and `server`:
   ```bash
   npm install
   npm --prefix client install
   npm --prefix server install
   ```
2. Place your Firebase Admin service account JSON at `server/firebase-key.json`.
3. Copy `.env.example` to `server/.env` (or root `.env`) and fill in `GEMINI_API_KEY`, `OWNER_PIN`, `OWNER_PHONE`, and `PARLOUR_NAME`.
4. Seed Firestore with the 20 parlour services and `settings/main`:
   ```bash
   npm run seed
   ```
5. Start development servers (Express + Vite):
   ```bash
   npm run dev
   ```

## Useful Scripts

- `npm run dev` — Run client and server concurrently
- `npm run build` — Build client into `client/dist`
- `npm start` — Start Express server
- `npm run seed` — Seed initial services and settings (idempotent)
- `npm run test:chat` — Test `POST /api/chat` with sample Hinglish messages
- `npm run encode:key` — Print base64 string of `server/firebase-key.json` for Render
- `npm run reset:demo` — Clear appointments/customers/conversations and load demo bookings

## Deploy on Render

1. Push the repo to GitHub (`.gitignore` excludes `node_modules`, `.env`, `firebase-key.json`, and `dist`).
2. Create a new **Web Service** on Render pointing to this repo:
   - **Build Command:**
     ```bash
     npm install && npm --prefix client install && npm --prefix server install && npm run build
     ```
   - **Start Command:**
     ```bash
     npm start
     ```
3. Generate base64 credentials locally:
   ```bash
   npm run encode:key
   ```
4. Add these **Environment Variables** in Render:
   - `NODE_ENV=production`
   - `GEMINI_API_KEY=...`
   - `GEMINI_MODEL=gemini-3.5-flash-lite`
   - `FIREBASE_SERVICE_ACCOUNT_BASE64=<output from npm run encode:key>`
   - `OWNER_PIN=<your 4-digit PIN>`
   - `OWNER_PHONE=<owner 10-digit phone>`
   - `PARLOUR_NAME=Glow Parlour AI`
   - `VITE_APP_NAME=Glow Parlour AI`
5. Deploy! Express listens on `process.env.PORT`, serves `client/dist`, and returns `index.html` for `/owner`, `/chat`, `/book`, and `/contact` on page refresh.

## Hosting Frontend on Cloudflare Pages + Backend on Render

If you host `client/dist` separately on Cloudflare Pages (`*.pages.dev`), set `VITE_API_URL=https://<your-render-service>.onrender.com` in Cloudflare Pages Environment Variables so `/api/*` requests go to your Express backend instead of Cloudflare Pages static hosting.
