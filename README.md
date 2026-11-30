# Stanza Living – app prototype (v2)

React 18 + Vite, with three.js (`@react-three/fiber`, `@react-three/drei`) for the 3D room explorer.
Two apps from one codebase:

| App | Path | For |
|---|---|---|
| **Explore** | `/` | Find a home: cities, listings, property pages, 3D room tour, compare, visits, reserve |
| **Resident** | `/resident.html` (or `/resident`) | After moving in: home, AI assistant, requests, rewards, move-out |

Reserving a room in Explore hands off to the Resident app. Resident login: any 10-digit number, OTP **8571**.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5175
```

## Deploy on Vercel (via GitHub)
1. Create a new repository on GitHub and push this folder (or upload it – **without** `node_modules` and `dist`).
2. On vercel.com: **Add New → Project**, import the repository, and click **Deploy**. `vercel.json` already sets the Vite build.
3. Open the link on your iPhone in Safari → Share → **Add to Home Screen** for a full-screen app with its own icon.
   Add both `/` (Explore) and `/resident` (Resident) if you want both apps on the home screen.

## Notes
- Prototype only: payments, OTP and ticket updates are simulated; the assistant is rule-based.
- Room photos are hot-linked from Unsplash (free license), so the phone needs internet.
- Appearance (light/dark/system) is in Profile → Appearance.
