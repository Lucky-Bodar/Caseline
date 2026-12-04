import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { initDatabase } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

initDatabase();

const app = express();
app.use(express.json({ limit: '1mb' }));

function mapProduct(row) {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    categoryId: row.category_id,
    categoryName: row.category_name,
    shortDesc: row.short_desc,
    fullDesc: row.full_desc,
    imageUrl: row.image_url,
    secondaryImageUrl: row.secondary_image_url,
    specMaterial: row.spec_material,
    specDimensions: row.spec_dimensions,
    specStrength: row.spec_strength,
    unitWeightGrams: row.unit_weight_grams,
    packMultiple: row.pack_multiple,
    palletCapacity: row.pallet_capacity,
    leadTimeDays: row.lead_time_days,
    badge: row.badge,
    variants: JSON.parse(row.variants_json || '[]'),
    tiers: JSON.parse(row.tiers_json),
    highlights: JSON.parse(row.highlights_json),
  };
}

function mapOrder(row) {
  return {
    orderNumber: row.order_number,
    trackingCode: row.tracking_code,
    customerName: row.contact_name,
    companyName: row.company_name,
    gstin: row.gstin,
    email: row.email,
    phone: row.phone,
    deliveryAddress: row.delivery_address,
    city: row.city,
    pincode: row.pincode,
    deliveryMethod: row.freight_mode || 'Standard Delivery',
    paymentMethod: row.payment_method || 'UPI / Online',
    items: JSON.parse(row.items_json),
    subtotal: row.subtotal,
    gstAmount: row.gst_amount,
    shippingFee: row.freight_fee,
    totalAmount: row.total_amount,
    status: row.status,
    trackingEvents: JSON.parse(row.tracking_events_json),
    createdAt: row.created_at,
  };
}

function resolvePackPrice(tiers, quantity) {
  const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
  for (const t of sorted) {
    if (quantity >= t.minQty) return t.unitPrice;
  }
  return tiers[0].unitPrice;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'caseline-store-api', timestamp: new Date().toISOString() });
});

app.get('/api/products', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

  const rows = db.prepare('SELECT * FROM products ORDER BY rowid ASC').all();
  let products = rows.map(mapProduct);

  if (category && category !== 'all') {
    products = products.filter((p) => p.categoryId === category);
  }
  if (search) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search) ||
        p.specMaterial.toLowerCase().includes(search) ||
        p.shortDesc.toLowerCase().includes(search) ||
        p.categoryName.toLowerCase().includes(search)
    );
  }

  res.json({ products });
});

app.get('/api/orders', (req, res) => {
  const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
  const rows = email
    ? db.prepare('SELECT * FROM orders WHERE LOWER(email) = ? ORDER BY created_at DESC LIMIT 50').all(email)
    : db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 50').all();

  const orders = rows.map(mapOrder);
  const allOrders = db.prepare('SELECT items_json, total_amount, status FROM orders').all();

  let totalRevenue = 0;
  let totalItemsOrdered = 0;
  let activeOrders = 0;

  for (const r of allOrders) {
    totalRevenue += Number(r.total_amount) || 0;
    if (r.status !== 'DELIVERED' && r.status !== 'DELIVERED_DOCK_SIGNED') {
      activeOrders += 1;
    }
    try {
      const parsed = JSON.parse(r.items_json || '[]');
      for (const it of parsed) totalItemsOrdered += Number(it.quantity) || 0;
    } catch {
      // ignore malformed
    }
  }

  res.json({
    orders,
    summary: {
      totalOrders: allOrders.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalItemsOrdered,
      activeOrders,
    },
  });
});

app.get('/api/orders/track/:code', (req, res) => {
  const q = req.params.code.trim().toUpperCase();
  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ? OR UPPER(tracking_code) = ?')
    .get(q, q);

  if (!row) {
    return res.status(404).json({
      error: `Order "${req.params.code}" not found. Try ORD-2026-101 or TRK-88241.`,
    });
  }
  res.json({ order: mapOrder(row) });
});

app.patch('/api/orders/:orderNumber/status', (req, res) => {
  const orderNum = req.params.orderNumber.trim().toUpperCase();
  const row = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(orderNum);
  if (!row) {
    return res.status(404).json({ error: `Order ${orderNum} not found.` });
  }

  const FLOW = [
    { status: 'ORDER_PLACED', detail: 'Order confirmed & scheduled for packing.' },
    { status: 'PACKED', detail: 'Packed neatly at the Caseline warehouse and labelled.' },
    { status: 'SHIPPED', detail: 'Handed over to courier & on the way to your address.' },
    { status: 'DELIVERED', detail: 'Delivered safely at doorstep / receiving desk.' },
  ];

  // Map legacy status strings cleanly onto the simple 4-stage pipeline
  const normalizedCurrent =
    row.status === 'MANIFEST_CONFIRMED'
      ? 'ORDER_PLACED'
      : row.status === 'PALLETIZED'
        ? 'PACKED'
        : row.status === 'IN_TRANSIT_LINEHAUL'
          ? 'SHIPPED'
          : row.status === 'DELIVERED_DOCK_SIGNED'
            ? 'DELIVERED'
            : row.status;

  const currentIdx = Math.max(0, FLOW.findIndex((f) => f.status === normalizedCurrent));
  const nextStep = FLOW[Math.min(FLOW.length - 1, currentIdx + 1)];

  const events = JSON.parse(row.tracking_events_json || '[]');
  if (normalizedCurrent !== nextStep.status) {
    events.push({
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      location:
        nextStep.status === 'DELIVERED' ? `${row.city} (${row.pincode})` : 'Caseline Dispatch Warehouse',
      status: nextStep.status,
      detail: nextStep.detail,
    });

    db.prepare('UPDATE orders SET status = ?, tracking_events_json = ? WHERE order_number = ?').run(
      nextStep.status,
      JSON.stringify(events),
      row.order_number
    );
  }

  const updated = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(row.order_number);
  res.json({ order: mapOrder(updated) });
});

app.post('/api/orders', (req, res) => {
  const {
    customerName,
    contactName,
    companyName = '',
    gstin = '',
    email,
    phone,
    deliveryAddress,
    city,
    pincode,
    deliveryMethod = 'Standard Delivery',
    paymentMethod = 'UPI / Online',
    items,
  } = req.body || {};

  const buyerName = (customerName || contactName || '').trim();
  if (!buyerName || !email || !phone || !deliveryAddress || !city || !pincode) {
    return res.status(400).json({ error: 'Please fill in your name, contact info, and full delivery address.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty. Add at least one item before placing an order.' });
  }

  const lineSnapshots = [];
  let subtotal = 0;

  for (const item of items) {
    const productRow = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId);
    if (!productRow) {
      return res.status(400).json({ error: `Product not found: ${item.productId}` });
    }
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 0));
    const tiers = JSON.parse(productRow.tiers_json);
    const unitPrice = resolvePackPrice(tiers, qty);
    const lineTotal = Math.round(unitPrice * qty * 100) / 100;
    subtotal += lineTotal;
    lineSnapshots.push({
      sku: productRow.sku,
      name: item.variant ? `${productRow.name} (${item.variant})` : productRow.name,
      quantity: qty,
      unitPrice,
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
  // Simple, clear shipping rule: Free delivery at ₹2,500+ subtotal; otherwise ₹150 standard or ₹350 express
  const shippingFee =
    deliveryMethod === 'Express Delivery'
      ? 350
      : subtotal >= 2500
        ? 0
        : 150;
  const totalAmount = Math.round((subtotal + gstAmount + shippingFee) * 100) / 100;

  const randNum = Math.floor(1000 + Math.random() * 8999);
  const orderNumber = `ORD-2026-${randNum}`;
  const trackingCode = `TRK-${Math.floor(10000 + Math.random() * 89999)}`;
  const nowIso = new Date().toISOString();

  const trackingEvents = [
    {
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      location: 'Caseline Online Checkout',
      status: 'ORDER_PLACED',
      detail: `Order received for ${lineSnapshots.length} product(s) (${paymentMethod}). Preparing items for packing.`,
    },
  ];

  db.prepare(`
    INSERT INTO orders (
      order_number, tracking_code, company_name, gstin, po_number,
      contact_name, email, phone, delivery_address, city, pincode,
      hub_code, freight_mode, payment_method, items_json, subtotal, gst_amount, freight_fee,
      total_amount, status, tracking_events_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orderNumber,
    trackingCode,
    (companyName || buyerName).trim(),
    (gstin || '').trim().toUpperCase(),
    `WEB-${randNum}`,
    buyerName,
    email.trim().toLowerCase(),
    phone.trim(),
    deliveryAddress.trim(),
    city.trim(),
    pincode.trim(),
    'Main Dispatch Warehouse',
    deliveryMethod,
    paymentMethod,
    JSON.stringify(lineSnapshots),
    subtotal,
    gstAmount,
    shippingFee,
    totalAmount,
    'ORDER_PLACED',
    JSON.stringify(trackingEvents),
    nowIso
  );

  const created = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);
  res.status(201).json({ order: mapOrder(created) });
});

function handleCreateCustomRequest(req, res) {
  const {
    name,
    contactName,
    companyName = '',
    email,
    phone,
    category,
    sizeDetails,
    dimensions,
    quantity,
    monthlyVolume,
    notes = '',
  } = req.body || {};

  const requester = (name || contactName || '').trim();
  const dims = (sizeDetails || dimensions || '').trim();
  const qty = Math.max(50, Number(quantity || monthlyVolume) || 100);

  if (!requester || !email || !phone || !category || !dims) {
    return res.status(400).json({ error: 'Please fill in your name, contact details, packaging type, and size.' });
  }

  const requestCode = `REQ-${Math.floor(100000 + Math.random() * 899999)}`;
  const nowIso = new Date().toISOString();

  db.prepare(`
    INSERT INTO rfqs (
      rfq_code, company_name, gstin, contact_name, email, phone,
      category, dimensions, monthly_volume, print_spec, destination_pincode,
      notes, estimated_unit_range, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    requestCode,
    (companyName || requester).trim(),
    '',
    requester,
    email.trim().toLowerCase(),
    phone.trim(),
    category.trim(),
    dims,
    qty,
    'Custom Request',
    '',
    notes.trim(),
    'Our team will send a clear quote within 4 working hours',
    'RECEIVED',
    nowIso
  );

  res.status(201).json({
    request: {
      requestCode,
      name: requester,
      companyName: (companyName || requester).trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      category: category.trim(),
      sizeDetails: dims,
      quantity: qty,
      notes: notes.trim(),
      status: 'RECEIVED',
      createdAt: nowIso,
    },
  });
}

app.post('/api/custom-requests', handleCreateCustomRequest);
app.post('/api/rfqs', handleCreateCustomRequest);

app.post('/api/contact', (req, res) => {
  const { name, email, phone = '', message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const inquiryCode = `MSG-${Math.floor(100000 + Math.random() * 899999)}`;
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO contact_inquiries (inquiry_code, name, company_name, email, phone, topic, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    inquiryCode,
    name.trim(),
    '',
    email.trim().toLowerCase(),
    phone.trim(),
    'Customer Inquiry',
    message.trim(),
    'RECEIVED',
    createdAt
  );
  res.status(201).json({
    inquiry: {
      inquiryCode,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      message: message.trim(),
      status: 'RECEIVED',
      createdAt,
    },
  });
});

app.post('/api/subscribe', (req, res) => {
  const { email } = req.body || {};
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  db.prepare(`
    INSERT INTO subscribers (email, company, created_at)
    VALUES (?, '', ?)
    ON CONFLICT(email) DO NOTHING
  `).run(email.trim().toLowerCase(), new Date().toISOString());

  res.status(201).json({
    message: 'Subscribed! You will receive new product & discount alerts.',
  });
});

// Serve Vite build in production
const distDir = path.join(rootDir, 'dist');
app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) res.status(404).send('Run npm run build to generate frontend bundle.');
  });
});

const PORT = Number(process.env.PORT) || (process.env.NODE_ENV === 'production' ? 3000 : 3001);
app.listen(PORT, () => {
  console.log(`Caseline Storefront & API listening on http://localhost:${PORT}`);
});
