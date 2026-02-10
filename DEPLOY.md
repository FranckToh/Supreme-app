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

## Deploy on Vercel (manual)
1. Push this repo to GitHub.
2. Import into Vercel as a **Vite** app.
3. Add environment variable:
   - `VITE_GEMINI_API_KEY` = your Gemini API key
4. Build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Deploy.

## Auto-deploy to Vercel from GitHub Actions
This repo includes `.github/workflows/deploy-vercel.yml`.

Add these GitHub repository secrets:
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`
- `VITE_GEMINI_API_KEY`

Then push to `main` (or run the workflow manually). The workflow will:
1. Install dependencies
2. Build the Vite app
3. Build a Vercel deployment
4. Deploy to production

## Deploy on Netlify
1. Connect the repo in Netlify.
2. Set env var `VITE_GEMINI_API_KEY`.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy site.
