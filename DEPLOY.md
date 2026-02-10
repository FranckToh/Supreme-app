# Deploy & Play Guide

## Local play (fastest)
1. Copy env template:
   ```bash
   cp .env.example .env.local
   ```
2. Put your Gemini key in `.env.local` (`VITE_GEMINI_API_KEY`).
3. Install deps + run:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` and press **CONSULT NAVIGATOR** after selecting a rule.

## Deploy on Vercel
1. Push this repo to GitHub.
2. Import into Vercel as a **Vite** app.
3. Add environment variable:
   - `VITE_GEMINI_API_KEY` = your Gemini API key
4. Build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Deploy.

## Deploy on Netlify
1. Connect the repo in Netlify.
2. Set env var `VITE_GEMINI_API_KEY`.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy site.
