# Brew & Bean

React + Vite + Tailwind + Framer Motion + Recharts, with Firebase (Auth + Firestore) so orders from guests' phones appear live on the owner's admin screen. Without Firebase keys it runs in demo mode (browser storage, one device only).

## Run
`npm install`, `npm run dev`, `npm run build`.

## Firebase setup (free Spark plan, no Storage needed)
1. console.firebase.google.com → Add project → add a Web app → copy its config values into `.env` (see `.env.example`).
2. Authentication → Sign-in method → enable Email/Password → Users → Add user: the owner's email and a password.
3. Firestore Database → Create database (production mode) → Rules tab → paste `firestore.rules`, replace `owner@example.com` with the owner's email, Publish.
4. Put the same owner email in `.env` as `VITE_ADMIN_EMAIL`.
5. Run the site, open `/admin`, sign in, then click "Load sample menu" (and "Load sample photos").

## Deploy (Vercel)
Push to GitHub, import in Vercel, add every variable from `.env`, deploy. Then in Firebase → Authentication → Settings → Authorized domains, add your Vercel domain.

## Table QR ordering
Open `yourapp.vercel.app/admin` → Table QR → print the codes and put one on each table. A guest scans, enters name and phone, sees the menu, adds items and places the order. It appears instantly in Admin → Orders with a Table tag; the guest's page shows the status as you update it. Generate the codes from the live address, not localhost.

## Customise
Address, phone, hours: `src/layouts/SiteLayout.jsx`. Page copy and map: `src/pages/Pages.jsx`. Tax: `VITE_TAX_RATE`.

## Site details and extras
Phone, email, address, hours, social links and map location live in `src/config.js`; edit that one file with the café's real details. Included extras: dark mode, site search (opens the menu with the query), cookie notice, back-to-top, scroll progress bar, skip link, print styles, FAQ, floating call button, custom 404 and per-page titles and descriptions. UTM tags in a link (for example from a QR code) are saved with each order, reservation and inquiry.
