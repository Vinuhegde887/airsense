# Air Quality Dashboard

A multi-page Next.js application for visualizing air quality data, routes, and historical trends. Includes map-based views, sensor cards, charts, and simple AI-driven insights.

Key technologies: Next.js, React, Leaflet, Firebase, Recharts, Zustand, Tailwind.

## Quick Start

Prerequisites: Node.js (18+ recommended) and npm.

Install dependencies:

```bash
npm install
```

Run in development:

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm start
```

## Environment / Firebase

The app uses Firebase for data. Provide your Firebase config (API key, project ID, etc.) via environment variables or by updating `src/lib/firebase.ts` with your project values.

Common env vars to set in a `.env.local` file:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

## Project Structure (high level)

- `app/` — Next.js app routes and pages
- `src/components/` — UI components (maps, charts, cards)
- `src/lib/` — helpers (e.g., `aqi.ts`, `firebase.ts`, `routeRisk.ts`)
- `src/hooks/` — custom hooks
- `src/store/` — global state (Zustand)

Notable files:

- `src/lib/firebase.ts` — Firebase initialization and config
- `src/app/api/weather/route.ts` — weather API route
- `src/app/api/ai-insight/route.ts` — AI insight route

## Notes

- Dev server runs at http://localhost:3000 by default.
- Use the provided API routes for server-side data requests.

## Contributing

Feel free to open issues or PRs. For local changes, run the dev server and test UI flows.

---
Updated README with project overview and run instructions.
