# CASELINE Packaging — Ecommerce Packaging Storefront

**CASELINE Packaging** (`Caseline Supply & Transit LLP`) is a clean, multi-view packaging e-commerce store designed for quick everyday shopping and B2B bulk procurement across shipping boxes, tamper-proof courier bags, zip lock & BOPP pouches, bubble wrap, honeycomb paper wrap, packing tapes, thermal labels, and security envelopes.

---

## Storefront Layout & Features

- **Classic Header & 4-Column Mega Menu (`HeaderNav`):** Top announcement bar (`FREE SHIPPING ON ALL ORDERS`), centered **Caseline Packaging** header with `HOME`, hover/click **`ALL` Mega Menu**, category links, live search bar, `Account / My Orders` dropdown, `Wishlist`, and `Your Cart` bag trigger.
- **Visual Category Exploration (`HomeView` & `CatalogView`):**
  - Top 8 and bottom 8 circular category shortcuts covering all core packaging types (`Courier Bags`, `POD Courier Bags`, `Zip Lock Bags`, `Plain Boxes`, `A4 Sheets & Labels`, `Colour Courier Bags`, `Bubble Courier Bags`, `Clear BOPP Bags`, `Compostable Mailers`, `Custom Bags & Tapes`, `Bubble Wrap Rolls`, `Honey Comb Wrap`, `Woven Cargo Sacks`, `Heavy Duty Boxes`, `Direct Thermal Labels`, and `Security Envelopes`).
  - 4 promotional feature cards (`Eco Friendly Packaging`, `Seller Boxes & Pouches`, `Customized Packaging`, `Bubble Courier Bags`), `NEW ARRIVALS` (5 columns), `BEST SELLERS` (5 columns), `AFFORDABLE CHOICES` bulk promo strip, `ECOMMERCE PACKAGING MATERIAL` banner, customer reviews, interactive packaging blog posts, and dark 3-column trust strip.
- **Complete Shopping, Wishlist, Cart & B2B GST Checkout (`ProductView`, `WishlistView`, `CartDrawer`, `CartPageView`, `CheckoutView`, `OrdersView`):**
  - Product detail ordering page with angle switcher, style/thickness options, bulk pack tiers, and direct **`ADD TO CART`** / **`BUY IT NOW`**.
  - Slide-over **`YOUR CART`** drawer transitioning to a full **`YOUR CART`** page with `B2B INVOICE` GST credit notice bars, quantity steppers, and full **`CHECKOUT`** persisted to SQLite (`POST /api/orders`).
  - **`MY ORDERS & LIVE TRACKING`** displaying all placed backend orders, 4-step delivery progress (`Placed → Packed → Shipped → Delivered`), and printable tax receipts.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React (responsive from `320px` mobile flex to `1400px+` desktop)
- **Backend:** Node.js 22 & Express 4 with embedded SQLite (`node:sqlite` in `server/db.js`)

---

<div align="center">

**Director:** Lucky Bodar

**Caseline Supply & Transit LLP**

*Terms & Service: All packaging supplies ship with taxes included and free standard delivery across India; B2B GST invoicing is available via optional GSTIN entry during checkout.*

</div>
