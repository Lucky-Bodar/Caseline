# CASELINE — Secure Bulk Packaging & Freight Supply

**CASELINE** (`Caseline Supply & Transit LLP`) is a full-stack B2B industrial packaging and bulk freight procurement platform built for manufacturers, D2C brands, fulfillment warehouses, and enterprise supply-chain teams.

It unifies corrugated box sourcing, tamper-evident courier mailer extrusion, protective void-fill materials, thermal/A4 logistics labeling, custom brand printing, and multi-hub pallet transfer under a single specification-driven procurement workflow.

---

## About the Platform & Business Operations

### Who It Serves
- **E-Commerce & Marketplace Fulfillment Hubs:** High-velocity poly mailers, marketplace-compliant QR/document-sleeve pouches, 3-ply quick-lock boxes, and 4-cut A4 / direct thermal shipping labels.
- **Industrial & Export Shippers:** High-crush 5-ply & 7-ply triple-wall cartons (`ECT 32–71`), 12 mm PP pallet strapping & corner protectors, 23-micron machine-grade stretch wrap, and 50 kg woven consolidation sacks.
- **Apparel, Retail & Financial Institutions:** Frosted EVA garment zip sacks, crystal-clear self-seal BOPP pouches, custom-patterned rigid mailers, and sequential barcode tamper-evident security envelopes.
- **Sustainability-Driven Enterprises:** CPCB-compliant PBAT plant-starch compostable mailers, 80 GSM gusseted kraft paper bags, and expandable self-interlocking honeycomb kraft wrap.

### Core Platform Capabilities
- **27 Bulk Packaging SKUs Across 8 Engineering Lines**
  - Plain & Export Cartons (`3-Ply`, `5-Ply`, `7-Ply`, `Partitioned`, `Slim Mailer`)
  - Courier & Colour Bags (`White Co-Ex`, `QR/Document Sleeve`, `Colored Poly Mailers`, `PBAT Compostable`, `Security Envelopes`)
  - Zip Lock & Clear BOPP Pouches (`Transparent Grip-Seal Zip`, `Self-Seal Clear BOPP`, `Frosted EVA Garment Zip`)
  - Bubble Bags & Void Fill (`Bubble-Lined Poly Mailers`, `100m Dual-Layer Air Bubble Rolls`, `Expandable Honeycomb Kraft Wrap`)
  - Tape, Film & Bulk Sacks (`23μ Cast Pallet Stretch Film`, `48mm Acrylic Sealing Tape`, `50kg Bulk Cargo Woven Sacks`, `PP Strapping & Edge Protectors`)
  - A4 Sheets & Thermal Labels (`4-Cut A4 Sticky Label Sheets`, `4×6 Direct Thermal Barcode Rolls`)
  - Custom & Marketplace Kits (`Custom Branded Bags & Logo Tapes`, `Litho-Printed Master Cartons`, `Marketplace Seller Master Dispatch Pack`, `Eco Kraft Paper Bags`, `Custom Boutique Rigid Mailers`)
- **Contract Volume Tiering & GST Intelligence**
  - Multi-tier bulk pricing (`100` to `50,000+` units) with live unit-rate savings calculation
  - Instant **Ex-Works vs. Incl. 18% GST** price display toggle across the entire catalog
  - **Interactive Contract Rate Estimator** and **Pallet & Truckload Load Planner** calculating Euro pallet occupancy and gross cargo weight
- **Procurement Preferences & Spec Comparison**
  - Persistent **Saved Favorites (`♥`)** watchlist for rapid repeat ordering
  - **Recently Inspected** SKU strip and **Side-by-Side Spec Comparator** (up to 3 SKUs)
  - **Industry Packaging Playbooks** with 1-click sector bundle staging
- **Regional Cross-Dock Transfer Network & Order Ledger**
  - 4 regional transfer hubs: **Navi Mumbai (`BOM-HUB-01`)**, **Gurugram NCR (`DEL-HUB-02`)**, **Bengaluru (`BLR-HUB-03`)**, and **Kolkata (`CCU-HUB-04`)**
  - Printable **GST Tax Proforma Invoices** with PO number, GSTIN, and dock routing (`PTL Pallet`, `FTL Dedicated Truck`, `Air Priority`)
  - Real-time **Backend Order Ledger**, **Live Consignment Timeline Tracker**, **Custom Die-Cut RFQ Desk**, and **Enterprise Contact & FAQ Desk** backed by Express & SQLite

---

## Architecture & Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend:** Node.js 22 (`node:sqlite` built-in SQLite engine), Express 4
- **Database Schema (`server/db.js`):** Persistent SQLite tables for `products`, `hubs`, `orders`, `rfqs`, `buyer_accounts`, `subscribers`, and `contact_inquiries`
- **CI Verification:** Automated TypeScript, Vite production bundle, and SQLite seed validation via GitHub Actions (`.github/workflows/ci.yml`)

---

## Director & Corporate Information

- **Director:** **Lucky Bodar**
  - GitHub: [@Lucky-Bodar](https://github.com/Lucky-Bodar)
  - Repository: [Lucky-Bodar/Caseline](https://github.com/Lucky-Bodar/Caseline)
- **Operating Entity:** Caseline Supply & Transit LLP
- **Headquarters & Cross-Dock Hub:** Plot C-19, Taloja MIDC Industrial Corridor, Navi Mumbai, Maharashtra 410208, India
- **Procurement & Dispatch Desk:** `procurement@caseline.in` · `+91 22 4890 7400` *(Mon–Sat · 08:30–20:00 IST)*
