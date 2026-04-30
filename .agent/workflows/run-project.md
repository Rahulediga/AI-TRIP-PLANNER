---
description: How to run the AI Trip Planner project (frontend + email server)
---

# AI Trip Planner — Project Workflow

## Prerequisites
- **Node.js** v18+ installed
- Gmail App Password configured for `edigarahul2005@gmail.com`
- `.env.local` configured with Supabase and Gemini API keys

## Running the Project

You need **two terminals** to run the full application:

### Terminal 1 — Email Server (Express + Nodemailer)
// turbo
```bash
cd server
```
// turbo
```bash
node server.js
```
Expected output:
```
🚀 AI Trip Planner Email Server running on http://localhost:3001
📬 SMTP: edigarahul2005@gmail.com
✅ SMTP server is ready to send emails
```

### Terminal 2 — Frontend Dev Server (Vite)
// turbo
```bash
npm run dev
```
Expected output:
```
VITE ready in ~200ms
➜ Local: http://localhost:5173/
```

## Application Architecture

```
┌──────────────────────────────────────────────────────┐
│  Frontend (Vite + React + TypeScript)  :5173         │
│  ├── Auth         → Supabase Auth                    │
│  ├── Trip Gen     → Google Gemini AI                 │
│  ├── Cloud Trips  → Supabase (trips table)           │
│  ├── PDF Export   → Browser print API                │
│  └── Email Export → /api → Express server            │
├──────────────────────────────────────────────────────┤
│  Vite Proxy:  /api  →  http://localhost:3001         │
├──────────────────────────────────────────────────────┤
│  Backend (Express)  :3001                            │
│  ├── Nodemailer  → Gmail SMTP                        │
│  └── Puppeteer   → HTML → PDF conversion             │
└──────────────────────────────────────────────────────┘
```

## Key User Flows

### 1. Sign Up / Sign In
- User signs up or logs in via Supabase Auth (email/password or Google)
- Profile is created/synced in the `profiles` table

### 2. Generate Itinerary
- User fills out the trip form (destination, duration, budget, etc.)
- Gemini AI generates a personalized itinerary
- Itinerary is displayed with a premium UI

### 3. Save Trip
- **Local**: Saves to browser localStorage
- **Cloud**: Saves to Supabase `trips` table (requires login)

### 4. Export Trip
- **PDF**: Opens browser print dialog for saving as PDF
- **HTML**: Downloads the itinerary as an HTML file
- **Email PDF**: Sends a styled PDF to the user's email via Nodemailer

### 5. Cloud Trips
- View, search, filter, and delete saved trips from Supabase

### 6. Loyalty System
- Earn points per trip, track tiers (Bronze → Platinum)

## Environment Variables (`.env.local`)
```
GEMINI_API_KEY=your_gemini_api_key
VITE_SUPABASE_URL=https://dmhzbfkmfejppqucmecy.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Build for Production
// turbo
```bash
npm run build
```
Output goes to `dist/` folder.

## Stopping the Servers
- Press `Ctrl+C` in each terminal to stop the respective server
