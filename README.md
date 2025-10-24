# SafeSpeak

SafeSpeak is a Next.js 14 PWA for privacy-first incident reporting, encrypted evidence handling, and real-time support. It combines Firebase, Supabase, Ethereum anchoring, and client-side AI tooling to keep survivors safe.

## Features

- Anonymous Firebase Auth (email link & anonymous fallback)
- On-device face blur (FaceDetector API → TF.js BlazeFace fallback)
- AES-GCM evidence encryption before upload; Supabase signed URLs
- AI-assisted PII redaction & triage (DeepSeek R1 optional, heuristics fallback)
- Ethereum Sepolia / Polygon Amoy anchoring via `ethers@6`
- End-to-end chat with `tweetnacl` secretbox + disappearing messages
- Verified NGO resources sourced from Firestore
- Legal Pack PDF generator (`pdf-lib`)
- Safety UX: Quick Exit, Stealth mode title/theme swap, PWA manifest & CSP headers

## Stack

- Next.js 14 App Router, TypeScript, Tailwind CSS, next-pwa
- Firebase (client auth) + Firestore, Firebase Admin (server API)
- Supabase Storage private bucket `evidence`
- Ethers v6 JSON-RPC (Sepolia/Amoy)
- Optional DeepSeek REST API
- TensorFlow.js BlazeFace
- tweetnacl, pdf-lib

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**
   Copy `.env.example` → `.env` (server) and `.env.local.example` → `.env.local` (client). Fill with your credentials:

   - Firebase client config (`NEXT_PUBLIC_FIREBASE_*`)
   - Firebase service account JSON (single-line) for admin routes (`FIREBASE_SERVICE_ACCOUNT`)
   - Supabase project URL + service role key
   - Sepolia / Amoy JSON-RPC + private key for anchoring
   - Optional `DEEPSEEK_API_KEY` for R1 classification/redaction
   - `NGO_PUBLIC_KEY_B64` public key fingerprint for NGO verification workflows
   - `DEV_SEED_TOKEN` secret used by `/api/dev/*` seed routes
   - `NEXT_PUBLIC_APP_STEALTH_NEUTRAL_URL` (Quick Exit target)

3. **Supabase**
   - Create bucket `evidence` (private) in Storage.
   - Grant service role key R/W.

4. **Firebase**
   - Enable Anonymous Auth and Email Link sign-in.
   - Create an indexable Firestore database.

5. **Run locally**
   ```bash
   npm run dev
   ```
   The CSP header is attached to every response. Manifest is served from `/manifest.json` for PWA installs.

## Optional seed helpers

Send authenticated POST requests with header `x-seed-token: $DEV_SEED_TOKEN`:

- `POST /api/dev/seed-ngos` → populate verified NGO list
- `POST /api/dev/seed-chat` → create lobby chat with encrypted welcome message
- `POST /api/dev/seed-report` → insert example report metadata

## API surface

- `POST /api/redact` → `{ redacted, detected[] }`
- `POST /api/classify` → `{ categories[], priority, summary }`
- `POST /api/anchor` → anchors 64-char SHA-256 hex on chain (offline stub without RPC)
- `POST /api/supabase/sign-upload` → signed PUT URL for `evidence` bucket
- `POST /api/supabase/sign-download` → time-limited download URL
- `POST /api/supabase/remove` → delete stored object
- `GET /api/resources` → verified NGO listing
- `GET /api/debug/env` → sanity check environment availability

## Frontend routes

- `/` landing, quick access to report/chat/resources
- `/report/new` secure submission pipeline (redact → blur → encrypt → upload → classify → anchor)
- `/report/[id]` review redacted data, blockchain link, legal pack download
- `/chat/[chatId]` E2E chat with per-session secretbox key & 1h expiry
- `/resources` verified NGOs
- `/settings` email link auth tools
- `/debug/uid` current Firebase UID display

## Testing & deployment

- `npm run lint` for static checks
- Build for production with `npm run build`
- Deploy to Vercel (see deployment instructions from the task brief). After deployment, test via `curl https://agentic-10fe42d5.vercel.app`.

## Notes

- DeepSeek API is optional; heuristics keep the app functional offline.
- Blockchain anchoring is skipped gracefully if RPC creds are missing.
- Stealth mode swaps document title and palette; Quick Exit jumps to neutral site.
- Evidence download links require client-side decryption using stored keys (`narrativeKey`, `evidence.key`, `evidence.iv`).

Stay safe ✊
