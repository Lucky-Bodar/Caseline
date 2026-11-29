# CASELINE — Secure Bulk Packaging & Freight Supply

Full-stack B2B e-commerce platform engineered for companies procuring bulk corrugated cartons, tamper-evident poly mailers, zip-lock & BOPP pouches, void-fill cushioning, pallet stretch wrap, A4/thermal shipping labels, and custom-printed packaging with pan-India pallet transfer.

---

## Key Features

- **27 Bulk Packaging SKUs Across 8 Engineering Lines**
  - Plain & Export Cartons (`3-Ply`, `5-Ply`, `7-Ply`, `Partitioned`, `Slim Mailer`)
  - Courier & Colour Bags (`White Co-Ex`, `QR/Document Sleeve`, `Colored Poly Mailers`, `PBAT Compostable`, `Bank Security Pouches`)
  - Zip Lock & Clear BOPP Pouches (`Transparent Zip Lock`, `Self-Seal Clear BOPP`, `Frosted EVA Zip Sacks`)
  - Bubble Bags & Void Fill (`Bubble-Lined Mailers`, `100m Air Bubble Rolls`, `Expandable Honeycomb Kraft Wrap`)
  - Tape, Film & Bulk Sacks (`23μ Pallet Stretch Wrap`, `48mm Acrylic Sealing Tape`, `50kg Woven Sacks`, `PP Strapping & Edge Protectors`)
  - A4 Sheets & Thermal Labels (`4-Cut A4 Sticky Sheets`, `4×6 Direct Thermal Rolls`)
  - Custom & Marketplace Kits (`Custom Branded Bags & Tapes`, `Litho Cartons`, `Marketplace Seller Dispatch Kits`, `Eco Kraft Paper Mailers`)
- **B2B User Preferences & Spec Tools**
  - Live **Ex-Works / Incl. 18% GST** price display toggle across the entire platform
  - Persistent **Saved Favorites (`♥`)** watchlist & **Recently Inspected** SKU strip
  - Side-by-side **Spec Comparator** (up to 3 SKUs)
  - Interactive **Instant Contract Rate Estimator**, **Pallet & Truckload Load Planner**, and **Industry Packaging Playbooks**
- **Full-Stack Express + SQLite Procurement Backend**
  - Powered by **Node.js 22 (`node:sqlite`)** and **Express** (`server/index.js`, `server/db.js`)
  - **Live Checkout & Printable GST Tax Invoice** (`POST /api/orders`)
  - **Live Backend Order Ledger & Consignment Tracker** (`GET /api/orders`, `GET /api/orders/track/:code`, `PATCH /api/orders/:orderNumber/status`)
  - **Custom Print & Die-Cut RFQ Desk** (`POST /api/rfqs`, `GET /api/rfqs`)
  - **Contact & Dispatch Desk + Buyer GST Profiles** (`POST /api/contact`, `GET/POST /api/accounts`, `POST /api/subscribe`)

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend:** Node.js 22 (`node:sqlite`), Express 4
- **Database:** Auto-seeded SQLite (`server/data/caseline.db`)

---

## Local Setup & Commands

Requires **Node.js 22+** (for built-in `node:sqlite`).

```bash
# 1. Install dependencies
npm install

# 2. Build frontend production bundle
npm run build

# 3. Start full-stack server (API + built frontend on http://localhost:3000)
npm start
```

For hot-reload development (Express API on `:3001` + Vite HMR on `:5173`):

```bash
npm run dev
```
