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
    companyName: row.company_name,
    gstin: row.gstin,
    poNumber: row.po_number,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    deliveryAddress: row.delivery_address,
    city: row.city,
    pincode: row.pincode,
    hubCode: row.hub_code,
    freightMode: row.freight_mode,
    items: JSON.parse(row.items_json),
    subtotal: row.subtotal,
    gstAmount: row.gst_amount,
    freightFee: row.freight_fee,
    totalAmount: row.total_amount,
    status: row.status,
    trackingEvents: JSON.parse(row.tracking_events_json),
    createdAt: row.created_at,
  };
}

function resolveTierPrice(tiers, quantity) {
  const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
  for (const t of sorted) {
    if (quantity >= t.minQty) return t.unitPrice;
  }
  return tiers[0].unitPrice;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'caseline-api', timestamp: new Date().toISOString() });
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

  const orderTotals = db.prepare('SELECT COUNT(*) as c FROM orders').get();
  res.json({
    products,
    stats: {
      totalUnitsShipped: 4820000 + (orderTotals.c || 0) * 12500,
      activeCorporateClients: 640 + (orderTotals.c || 0),
      dispatchHubs: 4,
    },
  });
});

app.get('/api/hubs', (_req, res) => {
  const rows = db.prepare('SELECT * FROM hubs ORDER BY rowid ASC').all();
  res.json({
    hubs: rows.map((r) => ({
      code: r.code,
      city: r.city,
      facilityName: r.facility_name,
      corridor: r.corridor,
      dispatchSla: r.dispatch_sla,
      dailyPalletCapacity: r.daily_pallet_capacity,
      activeTrucks: r.active_trucks,
      cutoffTime: r.cutoff_time,
      serviceZones: JSON.parse(r.service_zones_json),
      imageUrl: r.image_url,
    })),
  });
});

app.get('/api/orders', (req, res) => {
  const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
  const rows = email
    ? db.prepare('SELECT * FROM orders WHERE LOWER(email) = ? ORDER BY created_at DESC').all(email)
    : db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 50').all();
  const orders = rows.map(mapOrder);

  const allOrders = db.prepare('SELECT items_json, total_amount, status FROM orders').all();
  let totalRevenue = 0;
  let totalUnitsOrdered = 0;
  let activeDispatches = 0;
  for (const r of allOrders) {
    totalRevenue += Number(r.total_amount) || 0;
    if (r.status !== 'DELIVERED_DOCK_SIGNED') activeDispatches += 1;
    try {
      const parsed = JSON.parse(r.items_json || '[]');
      for (const it of parsed) totalUnitsOrdered += Number(it.quantity) || 0;
    } catch {
      // ignore malformed
    }
  }

  res.json({
    orders,
    metrics: {
      totalOrders: allOrders.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalUnitsOrdered,
      activeDispatches,
    },
  });
});

app.patch('/api/orders/:orderNumber/status', (req, res) => {
  const orderNum = req.params.orderNumber.trim().toUpperCase();
  const row = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(orderNum);
  if (!row) {
    return res.status(404).json({ error: `Order ${orderNum} not found.` });
  }

  const FLOW = [
    { status: 'MANIFEST_CONFIRMED', detail: 'PO & 18% GST invoice verified at origin hub.' },
    { status: 'PALLETIZED', detail: 'Cartons/bags stretch-wrapped onto tagged Euro pallets.' },
    { status: 'IN_TRANSIT_LINEHAUL', detail: 'Dispatched via GPS-sealed truck along interstate corridor.' },
    { status: 'DELIVERED_DOCK_SIGNED', detail: 'Delivered to receiving dock; digital POD signed.' },
  ];

  const requestedStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
  const currentIdx = FLOW.findIndex((f) => f.status === row.status);
  const nextStep =
    FLOW.find((f) => f.status === requestedStatus) ||
    FLOW[Math.min(FLOW.length - 1, currentIdx + 1)] ||
    FLOW[FLOW.length - 1];

  const events = JSON.parse(row.tracking_events_json || '[]');
  if (row.status !== nextStep.status) {
    events.push({
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      location:
        nextStep.status === 'DELIVERED_DOCK_SIGNED'
          ? `${row.city} Receiving Dock`
          : `${row.hub_code} Ops Terminal`,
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

app.get('/api/orders/track/:code', (req, res) => {
  const q = req.params.code.trim().toUpperCase();
  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ? OR UPPER(tracking_code) = ?')
    .get(q, q);

  if (!row) {
    return res.status(404).json({ error: `No consignment found matching "${req.params.code}". Try CSL-2026-8841 or TRK-DEL-44108.` });
  }
  res.json({ order: mapOrder(row) });
});

app.post('/api/orders', (req, res) => {
  const {
    companyName,
    gstin = '',
    poNumber = '',
    contactName,
    email,
    phone,
    deliveryAddress,
    city,
    pincode,
    hubCode = 'BOM-HUB-01',
    freightMode = 'PTL_PALLET',
    items,
  } = req.body || {};

  if (!companyName || !contactName || !email || !phone || !deliveryAddress || !city || !pincode) {
    return res.status(400).json({ error: 'All company contact and warehouse dock address fields are required.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Bulk manifest must contain at least one product SKU.' });
  }

  const lineSnapshots = [];
  let subtotal = 0;

  for (const item of items) {
    const productRow = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId);
    if (!productRow) {
      return res.status(400).json({ error: `Unknown product SKU ID: ${item.productId}` });
    }
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 0));
    const tiers = JSON.parse(productRow.tiers_json);
    const unitPrice = resolveTierPrice(tiers, qty);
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

  let freightFee = 0;
  if (freightMode === 'PTL_PALLET') {
    freightFee = subtotal >= 25000 ? 0 : 1450;
  } else if (freightMode === 'FTL_DEDICATED') {
    freightFee = subtotal >= 95000 ? 0 : 4800;
  } else {
    freightFee = Math.max(2200, Math.round(subtotal * 0.055));
  }

  const totalAmount = Math.round((subtotal + gstAmount + freightFee) * 100) / 100;
  const randSuffix = Math.floor(1000 + Math.random() * 8999);
  const orderNumber = `CSL-2026-${randSuffix}`;
  const hubPrefix = hubCode.split('-')[0] || 'BOM';
  const trackingCode = `TRK-${hubPrefix}-${Math.floor(10000 + Math.random() * 89999)}`;
  const nowIso = new Date().toISOString();

  const trackingEvents = [
    {
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      location: `${hubCode} Allocation Desk`,
      status: 'MANIFEST_CONFIRMED',
      detail: `Bulk PO ${poNumber || 'Direct Web PO'} logged. Stock allocated across ${lineSnapshots.length} SKU line(s) for GST tax invoicing.`,
    },
    {
      timestamp: 'Scheduled Next Dispatch Window',
      location: `${hubCode} Pallet Bay`,
      status: 'STAGED_FOR_PALLETIZATION',
      detail: `Assigned to ${freightMode.replace('_', ' ')} corridor bound for ${city} (${pincode}).`,
    },
  ];

  db.prepare(`
    INSERT INTO orders (
      order_number, tracking_code, company_name, gstin, po_number,
      contact_name, email, phone, delivery_address, city, pincode,
      hub_code, freight_mode, items_json, subtotal, gst_amount, freight_fee,
      total_amount, status, tracking_events_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orderNumber,
    trackingCode,
    companyName.trim(),
    (gstin || 'UNREGISTERED-B2C').trim().toUpperCase(),
    (poNumber || `WEB-${randSuffix}`).trim(),
    contactName.trim(),
    email.trim().toLowerCase(),
    phone.trim(),
    deliveryAddress.trim(),
    city.trim(),
    pincode.trim(),
    hubCode,
    freightMode,
    JSON.stringify(lineSnapshots),
    subtotal,
    gstAmount,
    freightFee,
    totalAmount,
    'MANIFEST_CONFIRMED',
    JSON.stringify(trackingEvents),
    nowIso
  );

  // Upsert corporate buyer profile automatically
  db.prepare(`
    INSERT INTO buyer_accounts (
      email, company_name, gstin, contact_name, phone,
      default_address, default_city, default_pincode, credit_tier
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      company_name = excluded.company_name,
      gstin = excluded.gstin,
      contact_name = excluded.contact_name,
      phone = excluded.phone,
      default_address = excluded.default_address,
      default_city = excluded.default_city,
      default_pincode = excluded.default_pincode
  `).run(
    email.trim().toLowerCase(),
    companyName.trim(),
    (gstin || '').trim().toUpperCase(),
    contactName.trim(),
    phone.trim(),
    deliveryAddress.trim(),
    city.trim(),
    pincode.trim(),
    subtotal >= 50000 ? 'NET-30 ELIGIBLE' : 'STANDARD PREPAID / GST'
  );

  const created = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);
  res.status(201).json({ order: mapOrder(created) });
});

app.get('/api/rfqs', (_req, res) => {
  const rows = db.prepare('SELECT * FROM rfqs ORDER BY created_at DESC LIMIT 15').all();
  res.json({
    rfqs: rows.map((r) => ({
      rfqCode: r.rfq_code,
      companyName: r.company_name,
      gstin: r.gstin,
      contactName: r.contact_name,
      email: r.email,
      phone: r.phone,
      category: r.category,
      dimensions: r.dimensions,
      monthlyVolume: r.monthly_volume,
      printSpec: r.print_spec,
      destinationPincode: r.destination_pincode,
      notes: r.notes,
      estimatedUnitRange: r.estimated_unit_range,
      status: r.status,
      createdAt: r.created_at,
    })),
  });
});

app.post('/api/rfqs', (req, res) => {
  const {
    companyName,
    gstin = '',
    contactName,
    email,
    phone,
    category,
    dimensions,
    monthlyVolume,
    printSpec,
    destinationPincode,
    notes = '',
  } = req.body || {};

  if (!companyName || !contactName || !email || !phone || !category || !dimensions || !monthlyVolume) {
    return res.status(400).json({ error: 'Please complete company, volume, and specification fields.' });
  }

  const vol = Math.max(500, Number(monthlyVolume) || 1000);
  const rfqCode = `RFQ-${Math.floor(100000 + Math.random() * 899999)}`;
  let baseLow = 4.2;
  let baseHigh = 6.5;
  if (category.toLowerCase().includes('carton') || category.toLowerCase().includes('box')) {
    baseLow = vol >= 10000 ? 18.5 : 24.0;
    baseHigh = vol >= 10000 ? 31.0 : 42.0;
  } else if (category.toLowerCase().includes('tape')) {
    baseLow = 34.0;
    baseHigh = 48.0;
  } else if (vol >= 25000) {
    baseLow = 2.4;
    baseHigh = 3.8;
  }

  const estimatedUnitRange = `₹${baseLow.toFixed(2)} – ₹${baseHigh.toFixed(2)} / unit (indicative ex-works)`;
  const nowIso = new Date().toISOString();

  db.prepare(`
    INSERT INTO rfqs (
      rfq_code, company_name, gstin, contact_name, email, phone,
      category, dimensions, monthly_volume, print_spec, destination_pincode,
      notes, estimated_unit_range, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    rfqCode,
    companyName.trim(),
    gstin.trim().toUpperCase(),
    contactName.trim(),
    email.trim().toLowerCase(),
    phone.trim(),
    category.trim(),
    dimensions.trim(),
    vol,
    printSpec || '2-Color Flexo Logo',
    destinationPincode || '400001',
    notes.trim(),
    estimatedUnitRange,
    'ENGINEERING_REVIEW',
    nowIso
  );

  res.status(201).json({
    rfq: {
      rfqCode,
      companyName: companyName.trim(),
      gstin: gstin.trim().toUpperCase(),
      contactName: contactName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      category: category.trim(),
      dimensions: dimensions.trim(),
      monthlyVolume: vol,
      printSpec: printSpec || '2-Color Flexo Logo',
      destinationPincode: destinationPincode || '400001',
      notes: notes.trim(),
      estimatedUnitRange,
      status: 'ENGINEERING_REVIEW',
      createdAt: nowIso,
    },
  });
});

app.get('/api/accounts/:email', (req, res) => {
  const row = db
    .prepare('SELECT * FROM buyer_accounts WHERE LOWER(email) = ?')
    .get(req.params.email.trim().toLowerCase());
  if (!row) {
    return res.status(404).json({ error: 'Corporate buyer email not found. Submit an order or save profile below.' });
  }
  res.json({
    account: {
      email: row.email,
      companyName: row.company_name,
      gstin: row.gstin,
      contactName: row.contact_name,
      phone: row.phone,
      defaultAddress: row.default_address,
      defaultCity: row.default_city,
      defaultPincode: row.default_pincode,
      creditTier: row.credit_tier,
    },
  });
});

app.post('/api/accounts', (req, res) => {
  const { email, companyName, gstin, contactName, phone, defaultAddress, defaultCity, defaultPincode } = req.body || {};
  if (!email || !companyName || !contactName) {
    return res.status(400).json({ error: 'Email, company name, and contact name are required.' });
  }
  db.prepare(`
    INSERT INTO buyer_accounts (
      email, company_name, gstin, contact_name, phone,
      default_address, default_city, default_pincode, credit_tier
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      company_name = excluded.company_name,
      gstin = excluded.gstin,
      contact_name = excluded.contact_name,
      phone = excluded.phone,
      default_address = excluded.default_address,
      default_city = excluded.default_city,
      default_pincode = excluded.default_pincode
  `).run(
    email.trim().toLowerCase(),
    companyName.trim(),
    (gstin || '').trim().toUpperCase(),
    contactName.trim(),
    (phone || '').trim(),
    (defaultAddress || '').trim(),
    (defaultCity || '').trim(),
    (defaultPincode || '').trim(),
    'VERIFIED B2B ACCOUNT'
  );
  const row = db.prepare('SELECT * FROM buyer_accounts WHERE email = ?').get(email.trim().toLowerCase());
  res.status(201).json({
    account: {
      email: row.email,
      companyName: row.company_name,
      gstin: row.gstin,
      contactName: row.contact_name,
      phone: row.phone,
      defaultAddress: row.default_address,
      defaultCity: row.default_city,
      defaultPincode: row.default_pincode,
      creditTier: row.credit_tier,
    },
  });
});

app.post('/api/subscribe', (req, res) => {
  const { email, company = '' } = req.body || {};
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid corporate email required.' });
  }
  db.prepare(`
    INSERT INTO subscribers (email, company, created_at)
    VALUES (?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET company = excluded.company
  `).run(email.trim().toLowerCase(), company.trim(), new Date().toISOString());
  res.status(201).json({
    message: 'Subscribed to quarterly B2B rate cards & freight alerts.',
    subscriber: { email: email.trim().toLowerCase(), company: company.trim() },
  });
});

app.post('/api/contact', (req, res) => {
  const { name, companyName = '', email, phone = '', topic = 'Bulk Pricing', message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const inquiryCode = `INQ-${Math.floor(100000 + Math.random() * 899999)}`;
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO contact_inquiries (inquiry_code, name, company_name, email, phone, topic, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    inquiryCode,
    name.trim(),
    companyName.trim(),
    email.trim().toLowerCase(),
    phone.trim(),
    topic.trim(),
    message.trim(),
    'ASSIGNED_TO_DESK',
    createdAt
  );
  res.status(201).json({
    inquiry: {
      inquiryCode,
      name: name.trim(),
      companyName: companyName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      topic: topic.trim(),
      message: message.trim(),
      status: 'ASSIGNED_TO_DESK',
      createdAt,
    },
  });
});

// Serve production Vite build when built
const distDir = path.join(rootDir, 'dist');
app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) res.status(404).send('Run npm run build or use Vite dev server.');
  });
});

const PORT = Number(process.env.PORT) || (process.env.NODE_ENV === 'production' ? 3000 : 3001);
app.listen(PORT, () => {
  console.log(`Caseline API & Server listening on http://localhost:${PORT}`);
});
