# CASELINE — Packaging & Shipping Supplies Store

**CASELINE** (`Caseline Supply & Transit LLP`) is a simple, fast, full-stack online store for ordering everyday shipping boxes, courier bags, zip-lock pouches, bubble wrap rolls, packing tapes, and shipping labels—designed so any customer, shop owner, or growing business can find the right item and place an order in under a minute.

---

## What the Website Delivers

- **27 Ready-to-Ship Packaging Items Across 7 Clear Categories:**
  - **Shipping Boxes:** 3-Ply everyday boxes, 5-Ply strong boxes, slim flat postal boxes, 12-bottle divider cartons, and 7-Ply heavy moving boxes.
  - **Courier Bags:** White tamper-proof courier bags, bags with clear invoice pockets, colourful courier mailers, compostable bags, and `VOID` security envelopes.
  - **Zip Lock & Clear Bags:** Reclosable clear zip pouches, crystal-clear self-seal cellophane bags, and frosted slider-zip garment sacks.
  - **Bubble Wrap & Padding:** Padded bubble envelopes, 100m heavy-duty bubble rolls, and plastic-free honeycomb kraft paper wrap.
  - **Tapes, Stretch Wrap & Sacks:** High-stick BOPP packing tapes, stretch cling wrap rolls, box strapping kits, and 50 kg woven cargo sacks.
  - **Shipping Labels:** 4-per-sheet A4 self-adhesive labels and 4×6 thermal barcode rolls.
  - **Custom & Seller Kits:** Logo-printed tapes & mailers, brown kraft paper courier bags, custom logo printed boxes, rigid gift envelopes, and all-in-one seller starter kits.
- **Simple Pack Discounts:** Each item offers 4 clear pack sizes with instant per-unit pricing and built-in bulk savings.
- **Clean Cart & 1-Minute Checkout:** Slide-over cart with free standard delivery on orders ₹2,500+, UPI / Cash on Delivery / Bank Transfer options, and an optional Business GST Bill toggle.
- **Live Order Tracking & Printable Receipts:** Every placed order is stored in the SQLite backend and immediately visible under **My Orders**, complete with a 4-step delivery progress bar (`Order Placed` → `Packed` → `Shipped` → `Delivered`) and printable order receipt.

---

## How the Website Works

1. **Browse or Search (`HeroSection` & `ShopSection`):**
   Click any visual category card or filter pills, search items by name, save favorites (`♥`), inspect clear dimensions and multiple angles, pick a pack quantity, and click **Add to Cart**.
2. **Review Cart & Checkout (`CartDrawer`):**
   Adjust item quantities by pack multiple, pick Standard (`FREE` on ₹2,500+) or Express Delivery, fill in delivery address & payment method, and confirm your order (`POST /api/orders`).
3. **Track Orders & Print Bills (`OrdersSection`):**
   View live orders from the SQLite database (`GET /api/orders`), track by Order ID or Tracking Code (`GET /api/orders/track/:code`), advance delivery milestones (`PATCH /api/orders/:orderNumber/status`), or print the customer receipt.
4. **Custom Size Quotes & Help (`CustomAndHelpSection`):**
   Submit custom logo/dimension requests (`POST /api/custom-requests`) or send support messages (`POST /api/contact`).

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React (responsive across mobile `320px+` and desktop viewports)
- **Backend:** Node.js 22 & Express 4 with embedded SQLite (`node:sqlite` in `server/db.js`)

---

<div align="center">

**Director:** Lucky Bodar

**Caseline Supply & Transit LLP**

*Terms & Service: All orders include standard quality inspection and GST billing where applicable. Free standard delivery applies on orders of ₹2,500+ across India; orders under ₹2,500 ship at ₹150 flat rate. Dispatch times are subject to order confirmation and standard carrier schedules.*

</div>
