# CASELINE — Secure Bulk Packaging & Freight Supply

**CASELINE** (`Caseline Supply & Transit LLP`) is a full-stack B2B industrial packaging and bulk freight procurement platform engineered for manufacturers, D2C fulfillment centers, warehouse operators, and enterprise logistics teams ordering high-volume cartons, courier mailers, protective void fill, and pallet supplies.

Instead of single-parcel consumer shopping, CASELINE unifies specification-driven bulk sourcing, factory volume tiering, pallet load telemetry, GST-compliant PO checkout, regional cross-dock routing, and live shipment tracking inside a unified web platform.

---

## What the Website Delivers

- **27 Bulk Packaging SKUs Across 8 Engineering Lines**
  - **Plain & Export Cartons:** 3-Ply D2C quick-lock boxes, 5-Ply & 7-Ply triple-wall master cartons (`ECT 32–71`), partitioned glassware boxes, and slim FBA-grade mailers.
  - **Courier & Colour Bags:** White 65μ co-ex poly mailers, marketplace-ready QR/document sleeve mailers, multi-shade opaque courier pouches, CPCB-compliant PBAT compostable bags, and tamper-evident security envelopes.
  - **Zip Lock & Clear BOPP Pouches:** 50μ transparent grip-seal zip locks, self-seal virgin BOPP bags, and frosted EVA garment sacks.
  - **Bubble Bags & Void Fill:** Padded bubble-lined courier pouches, 100m dual-layer air-retention bubble rolls, and plastic-free expandable honeycomb kraft paper wrap.
  - **Tape, Film & Bulk Sacks:** 23μ machine/manual stretch wrap rolls, 48mm high-tack BOPP carton sealing tape, 50 kg woven HDPE/burlap cargo sacks, and PP pallet strapping kits.
  - **A4 Sheets & Thermal Labels:** Waterproof 4-cut A4 shipping sheets and 4×6 direct thermal barcode rolls.
  - **Custom Printed & Marketplace Kits:** Flexo-printed bags, custom logo security tapes, litho-printed cartons, eco kraft bags, boutique rigid mailers, and turnkey marketplace dispatch packs.
- **Volume-Tiered Contract Pricing & GST Controls:** Multi-tier pricing slabs (`100` to `50,000+` units) with live percentage savings calculation and a global **Ex-Works / Incl. +18% GST** display toggle.
- **Enterprise Logistics Tools:** Interactive pallet occupancy & cargo weight planner, regional hub selector (`BOM-HUB-01`, `DEL-HUB-02`, `BLR-HUB-03`, `CCU-HUB-04`), GST tax proforma invoices, and automated PTL/FTL freight calculation.

---

## How the Website Works

1. **Estimate Rates & Plan Pallet Loads (`HeroWorkbench` & `PalletPlanner`):**
   Buyers select packaging categories and batch volumes to preview live contract unit rates, pallet requirements, and gross cargo tonnage across regional linehaul vehicle capacities.
2. **Browse, Filter, Save & Compare (`CategorySpecGrid`, `BulkCatalog`, `CommandSearch`):**
   Filter SKUs across the 8 engineering lines, search by material, dimensions, or SKU (`Cmd+K` / `⌘K`), toggle between Ex-Works and `+18% GST` pricing, save favorites (`♥`) for monthly reorders, inspect detailed product specs (`ProductSpecModal`), compare up to 3 SKUs side-by-side (`CompareModal`), or stage pre-built **Industry Playbook** kits in one click.
3. **Stage Bulk Dispatch Manifest & GST Checkout (`ManifestDrawer` & `BuyerAccountModal`):**
   Add tiered lots in pack multiples, manage freight modes (`PTL Pallet`, `FTL Dedicated`, `Air Expedite`), load or save a Corporate GST Profile (`GSTIN`, contact details, default dock address), select the nearest fulfillment hub, and confirm the Purchase Order (`POST /api/orders`) with real-time SQLite persistence.
4. **Track Consignments & Print Tax Invoices (`TrackingPortal`):**
   Every placed order appears immediately in the **Live Checkout Order Ledger** (`GET /api/orders`), complete with printable **GST Tax Proforma Invoices**, AWB consignment timeline tracking (`GET /api/orders/track/:query`), and milestone stage progression (`PATCH /api/orders/:orderNumber/status`).
5. **Custom Die-Cut RFQ & Procurement Support (`CustomRfqStudio`, `ContactSection`, `ArchitecturalFooter`):**
   Teams requiring bespoke carton dimensions, micron specs, or branded print runs submit engineering requests (`POST /api/rfqs`), raise account tickets (`POST /api/contact`), or subscribe to mill-rate index updates (`POST /api/subscribe`). If the API backend is temporarily unreachable, a built-in static catalog snapshot keeps all 27 SKUs and 4 regional hubs browsable.

---

## Platform Architecture

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React (`responsive across mobile 320px+ through 1536px+ desktop viewports`)
- **Backend:** Express 4 & Node.js 22 (`node:sqlite` embedded SQLite database in `server/db.js`)
- **Database Tables:** `products`, `hubs`, `orders`, `rfqs`, `buyer_accounts`, `subscribers`, `contact_inquiries`
- **Automated Verification:** GitHub Actions CI workflow (`.github/workflows/ci.yml`) validating TypeScript compilation, Vite production builds, and SQLite seed initialization.

---

<div align="center">

**Director:** Lucky Bodar

**Caseline Supply & Transit LLP**

*Terms & Service: All B2B transactions operate under standard commercial supply terms—published MOQs and pack multiples apply per SKU; orders are billed Ex-Works with compliant 18% GST tax invoicing (eligible for Input Tax Credit) and e-Waybills on qualifying consignments; PTL pallet freight qualifies for free dispatch at ₹25,000+ subtotal and dedicated FTL truckloads at ₹95,000+; regional cross-dock cut-offs schedule same-day or 24-hour dispatch subject to Navi Mumbai jurisdiction.*

</div>
