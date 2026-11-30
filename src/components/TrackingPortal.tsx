import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Truck,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Database,
  ArrowRight,
  FileText,
  Printer,
  X,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api';
import { OrderMetrics, OrderRecord } from '../types';
import { formatCompactNumber, formatINR } from '../lib/format';

interface TrackingPortalProps {
  externalQuery?: string;
  preferredTab?: 'ledger' | 'tracker';
  orders: OrderRecord[];
  metrics: OrderMetrics;
  latestPurchasedOrder: OrderRecord | null;
  onRefreshOrders: () => void;
  onOrderUpdated: (updated: OrderRecord) => void;
}

export const TrackingPortal: React.FC<TrackingPortalProps> = ({
  externalQuery,
  preferredTab = 'ledger',
  orders,
  metrics,
  latestPurchasedOrder,
  onRefreshOrders,
  onOrderUpdated,
}) => {
  const [tab, setTab] = useState<'ledger' | 'tracker'>(preferredTab);
  const [query, setQuery] = useState(externalQuery || 'CSL-2026-8841');
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [advancingCode, setAdvancingCode] = useState<string | null>(null);
  const [invoiceModalOrder, setInvoiceModalOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');

  const fetchOrder = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.trackOrder(q);
      setActiveOrder(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Consignment not found');
      setActiveOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder(externalQuery || 'CSL-2026-8841');
  }, []);

  useEffect(() => {
    if (externalQuery) {
      setQuery(externalQuery);
      fetchOrder(externalQuery);
    }
  }, [externalQuery]);

  useEffect(() => {
    if (preferredTab) setTab(preferredTab);
  }, [preferredTab]);

  const handleAdvanceStatus = async (orderNumber: string) => {
    setAdvancingCode(orderNumber);
    try {
      const res = await api.advanceOrderStatus(orderNumber);
      onOrderUpdated(res.order);
      if (activeOrder?.orderNumber === res.order.orderNumber) {
        setActiveOrder(res.order);
      }
      if (invoiceModalOrder?.orderNumber === res.order.orderNumber) {
        setInvoiceModalOrder(res.order);
      }
    } finally {
      setAdvancingCode(null);
    }
  };

  return (
    <section
      id="tracking"
      className="scroll-mt-28 py-16 lg:py-22 bg-[#EAE4D7]/60 border-b border-[#121316]/12"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Top Heading & Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
              Live SQLite Backend Ledger &amp; Linehaul Telemetry
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#121316] mt-1">
              Purchased Orders &amp; Consignment Tracker
            </h2>
            <p className="text-sm text-[#121316]/70 mt-1.5 max-w-2xl">
              Every checkout purchase persists directly into the SQLite backend (`caseline.db`). Inspect itemized GST invoices, track hub scans, or advance fulfillment stages in real time.
            </p>
          </div>

          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1.5 sm:gap-2 bg-white p-1.5 rounded-2xl border border-[#121316]/15 shadow-sm">
            {[
              { id: 'ledger', label: `Order Ledger (${orders.length})`, icon: Database },
              { id: 'tracker', label: 'Track Shipment', icon: Truck },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as 'ledger' | 'tracker')}
                  className={`relative justify-center px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-[#121316]/75 hover:text-[#121316]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portal-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#121316] rounded-xl"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10 text-[#D94E28] shrink-0" />
                  <span className="relative z-10 truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Highlight Banner Immediately Shown When User Completes Checkout */}
        <AnimatePresence>
          {latestPurchasedOrder && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-[#245740] text-white rounded-2xl p-5 sm:p-6 shadow-xl border border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#B7F0D1] font-bold">
                  <CheckCircle2 className="w-4 h-4" /> LATEST CHECKOUT PURCHASE CONFIRMED &amp; STORED IN BACKEND
                </div>
                <div className="font-display font-extrabold text-xl sm:text-2xl">
                  {latestPurchasedOrder.orderNumber} · {latestPurchasedOrder.companyName}
                </div>
                <div className="text-xs font-mono text-white/85">
                  Tracking: <strong>{latestPurchasedOrder.trackingCode}</strong> ·{' '}
                  {latestPurchasedOrder.items.length} SKU line(s) · Grand Total:{' '}
                  <strong>{formatINR(latestPurchasedOrder.totalAmount)}</strong> (Incl. 18% GST)
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setInvoiceModalOrder(latestPurchasedOrder)}
                  className="px-4 py-2 rounded-xl bg-white text-[#121316] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" /> View GST Invoice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuery(latestPurchasedOrder.orderNumber);
                    fetchOrder(latestPurchasedOrder.orderNumber);
                    setTab('tracker');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#D94E28] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Track Timeline <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Backend SQLite Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#121316]/12 shadow-sm min-w-0">
            <div className="text-[10px] font-mono text-[#121316]/55 uppercase truncate">Orders in SQLite DB</div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-[#121316] mt-0.5 truncate">
              {metrics.totalOrders}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#121316]/12 shadow-sm min-w-0">
            <div className="text-[10px] font-mono text-[#121316]/55 uppercase truncate">Gross B2B Checkout Value</div>
            <div className="font-display font-extrabold text-lg sm:text-2xl text-[#245740] mt-0.5 truncate">
              {formatINR(metrics.totalRevenue)}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#121316]/12 shadow-sm min-w-0">
            <div className="text-[10px] font-mono text-[#121316]/55 uppercase truncate">Bulk Units Ordered</div>
            <div className="font-display font-extrabold text-2xl text-[#D94E28] mt-0.5">
              {formatCompactNumber(metrics.totalUnitsOrdered)}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-[#121316]/12 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono text-[#121316]/55 uppercase">Active Dispatches</div>
              <div className="font-display font-extrabold text-2xl text-[#121316] mt-0.5">
                {metrics.activeDispatches}
              </div>
            </div>
            <button
              type="button"
              onClick={onRefreshOrders}
              title="Refresh from SQLite backend"
              className="p-2.5 rounded-xl bg-[#F4F1EA] hover:bg-[#121316] hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'ledger' ? (
            <motion.div
              key="ledger-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl border border-[#121316]/15 shadow-lg overflow-hidden"
            >
              <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#121316] text-white flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono font-bold min-w-0">
                  <Database className="w-4 h-4 text-[#D94E28] shrink-0" />
                  <span className="break-words">LIVE CHECKOUT ORDER LEDGER (`GET /api/orders`)</span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-mono text-white/65">
                  SHOWING ALL {orders.length} PERSISTED PURCHASES
                </span>
              </div>

              <div className="divide-y divide-[#121316]/10">
                {orders.map((ord, idx) => {
                  const isNew = latestPurchasedOrder?.orderNumber === ord.orderNumber;
                  const isDelivered = ord.status === 'DELIVERED_DOCK_SIGNED';
                  return (
                    <motion.div
                      key={ord.orderNumber}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className={`p-3.5 sm:p-5 transition-colors ${
                        isNew ? 'bg-[#245740]/[0.06]' : 'hover:bg-[#F4F1EA]/55'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-[#121316] text-white">
                              {ord.orderNumber}
                            </span>
                            <span className="font-mono text-xs text-[#D94E28] font-bold break-all">
                              {ord.trackingCode}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                                isDelivered
                                  ? 'bg-[#245740]/15 text-[#245740]'
                                  : 'bg-[#D94E28]/15 text-[#D94E28]'
                              }`}
                            >
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                            {isNew && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#245740] text-white">
                                NEW CHECKOUT
                              </span>
                            )}
                          </div>

                          <div className="font-display font-bold text-sm sm:text-base text-[#121316] break-words">
                            {ord.companyName}{' '}
                            <span className="text-xs font-mono font-normal text-[#121316]/60 break-all">
                              (GSTIN: {ord.gstin}) · {ord.city}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {ord.items.map((it, i) => (
                              <span
                                key={`${it.sku}-${i}`}
                                className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EAE4D7] text-[#121316]/80"
                              >
                                {formatCompactNumber(it.quantity)} × {it.sku}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0 min-w-0">
                          <div className="text-left lg:text-right mr-2">
                            <div className="text-[10px] font-mono text-[#121316]/55">
                              INCL. 18% GST &amp; FREIGHT
                            </div>
                            <div className="font-display font-extrabold text-xl text-[#121316]">
                              {formatINR(ord.totalAmount)}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setInvoiceModalOrder(ord)}
                            className="px-3 py-2 rounded-xl border border-[#121316]/15 hover:bg-[#121316] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" /> Invoice
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setQuery(ord.orderNumber);
                              fetchOrder(ord.orderNumber);
                              setTab('tracker');
                            }}
                            className="px-3 py-2 rounded-xl bg-[#EAE4D7] hover:bg-[#121316] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Truck className="w-3.5 h-3.5" /> Track
                          </button>

                          {!isDelivered && (
                            <button
                              type="button"
                              disabled={advancingCode === ord.orderNumber}
                              onClick={() => handleAdvanceStatus(ord.orderNumber)}
                              className="px-3 py-2 rounded-xl bg-[#245740] hover:bg-[#1A4230] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              {advancingCode === ord.orderNumber ? 'Updating...' : 'Advance Stage'}
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tracker-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Search Bar + Quick Order Chips */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono text-[#121316]/60">QUICK SELECT:</span>
                  {orders.slice(0, 5).map((o) => (
                    <button
                      key={o.orderNumber}
                      type="button"
                      onClick={() => {
                        setQuery(o.orderNumber);
                        fetchOrder(o.orderNumber);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-mono border transition-colors cursor-pointer ${
                        activeOrder?.orderNumber === o.orderNumber
                          ? 'bg-[#121316] text-white border-[#121316]'
                          : 'bg-white hover:bg-[#121316]/5 text-[#121316] border-[#121316]/15'
                      }`}
                    >
                      {o.orderNumber} ({o.companyName.split(' ')[0]})
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    fetchOrder(query);
                  }}
                  className="flex gap-2 w-full md:w-auto"
                >
                  <div className="relative flex-1 min-w-0 md:w-72">
                    <Search className="w-4 h-4 text-[#121316]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Order # or TRK code"
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#121316]/15 text-xs font-mono focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded-xl bg-[#121316] hover:bg-[#D94E28] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {loading ? 'Locating...' : 'Locate'}
                  </button>
                </form>
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              {activeOrder && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-2xl border border-[#121316]/15 p-6 sm:p-8 shadow-lg">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#121316]/10">
                      <div>
                        <div className="text-[11px] font-mono text-[#D94E28] font-bold">
                          {activeOrder.orderNumber} · {activeOrder.trackingCode}
                        </div>
                        <h3 className="font-display font-bold text-xl text-[#121316]">
                          {activeOrder.companyName}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#245740]/15 text-[#245740] text-xs font-mono font-bold">
                          {activeOrder.status.replace(/_/g, ' ')}
                        </span>
                        {activeOrder.status !== 'DELIVERED_DOCK_SIGNED' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceStatus(activeOrder.orderNumber)}
                            className="px-3 py-1 rounded-full bg-[#D94E28] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Advance Stage
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 pl-2">
                      {activeOrder.trackingEvents.map((ev, i) => (
                        <motion.div
                          key={`${ev.status}-${i}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                          className="relative pl-7 pb-4 border-l-2 border-[#121316]/15 last:border-l-transparent last:pb-0"
                        >
                          <span
                            className={`absolute -left-[9px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center ${
                              i === activeOrder.trackingEvents.length - 1
                                ? 'bg-[#D94E28] text-white'
                                : 'bg-[#245740] text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          </span>
                          <div className="text-[11px] font-mono text-[#121316]/55">
                            {ev.timestamp} · {ev.location}
                          </div>
                          <div className="font-display font-bold text-sm text-[#121316] mt-0.5">
                            {ev.status.replace(/_/g, ' ')}
                          </div>
                          <p className="text-xs text-[#121316]/70 mt-0.5">{ev.detail}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#F4F1EA] rounded-2xl p-5 border border-[#121316]/12 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono font-bold">
                        <span className="inline-flex items-center gap-1.5">
                          <PackageCheck className="w-4 h-4 text-[#D94E28]" /> CONSIGNMENT LEDGER
                        </span>
                        <span>{activeOrder.hubCode}</span>
                      </div>

                      <div className="text-xs space-y-1 text-[#121316]/75 bg-white p-3 rounded-xl border border-[#121316]/8">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#D94E28] shrink-0 mt-0.5" />
                          <span>
                            {activeOrder.deliveryAddress}, {activeOrder.city} ({activeOrder.pincode})
                          </span>
                        </div>
                        <div className="font-mono text-[11px] pt-1">
                          GSTIN: {activeOrder.gstin} · PO: {activeOrder.poNumber}
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        {activeOrder.items.map((it, idx) => (
                          <div key={`${it.sku}-${idx}`} className="flex justify-between gap-2">
                            <span className="truncate">
                              {formatCompactNumber(it.quantity)} × {it.name}
                            </span>
                            <span className="font-mono font-semibold shrink-0">
                              {formatINR(it.lineTotal)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#121316]/12 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#121316]/65">
                        <Truck className="w-4 h-4 text-[#245740]" /> Total Invoice (Incl. GST)
                      </span>
                      <span className="font-display font-extrabold text-xl text-[#121316]">
                        {formatINR(activeOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Printable GST Tax Invoice Modal for Any Backend Order */}
      <AnimatePresence>
        {invoiceModalOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInvoiceModalOrder(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121316]/70 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white rounded-2xl border border-[#121316]/20 shadow-2xl overflow-hidden my-8"
            >
              <div className="px-6 py-4 bg-[#121316] text-white flex items-center justify-between no-print">
                <div className="font-display font-bold text-lg">
                  Tax Invoice — {invoiceModalOrder.orderNumber}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-lg bg-[#D94E28] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvoiceModalOrder(null)}
                    className="p-1.5 rounded-lg bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-5 text-xs">
                <div className="flex flex-wrap justify-between gap-4 border-b border-[#121316]/12 pb-4">
                  <div>
                    <div className="font-display font-extrabold text-xl text-[#121316]">
                      CASELINE SUPPLY &amp; TRANSIT LLP
                    </div>
                    <p className="text-[#121316]/65 font-mono text-[11px] mt-1">
                      Plot C-19, Taloja MIDC Industrial Corridor, Navi Mumbai, MH 410208
                    </p>
                  </div>
                  <div className="font-mono text-right">
                    <div className="font-bold text-[#D94E28]">{invoiceModalOrder.orderNumber}</div>
                    <div>AWB: {invoiceModalOrder.trackingCode}</div>
                    <div>HUB: {invoiceModalOrder.hubCode}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F4F1EA] p-4 rounded-xl">
                  <div>
                    <div className="font-mono text-[10px] text-[#121316]/55 uppercase">BILLED TO</div>
                    <div className="font-bold text-sm text-[#121316] mt-0.5">
                      {invoiceModalOrder.companyName}
                    </div>
                    <div className="font-mono text-[11px] mt-0.5">GSTIN: {invoiceModalOrder.gstin}</div>
                    <div className="font-mono text-[11px]">PO #: {invoiceModalOrder.poNumber}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[#121316]/55 uppercase">RECEIVING DOCK</div>
                    <div className="font-semibold mt-0.5">{invoiceModalOrder.contactName}</div>
                    <div className="text-[#121316]/75">
                      {invoiceModalOrder.deliveryAddress}, {invoiceModalOrder.city} - {invoiceModalOrder.pincode}
                    </div>
                    <div className="font-mono text-[11px]">{invoiceModalOrder.phone}</div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#121316]/15 font-mono text-[10px] text-[#121316]/60 uppercase">
                      <th className="py-2">SKU / Packaging Item</th>
                      <th className="py-2 text-right">Qty</th>
                      <th className="py-2 text-right">Unit Rate</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#121316]/10">
                    {invoiceModalOrder.items.map((it, i) => (
                      <tr key={`${it.sku}-${i}`}>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-[#121316]">{it.name}</div>
                          <div className="font-mono text-[10px] text-[#121316]/55">{it.sku}</div>
                        </td>
                        <td className="py-2.5 text-right font-mono">{formatCompactNumber(it.quantity)}</td>
                        <td className="py-2.5 text-right font-mono">{formatINR(it.unitPrice)}</td>
                        <td className="py-2.5 text-right font-mono font-bold">{formatINR(it.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>

                <div className="border-t border-[#121316]/15 pt-4 space-y-1.5 font-mono max-w-xs ml-auto">
                  <div className="flex justify-between">
                    <span>Ex-Works Subtotal</span>
                    <span>{formatINR(invoiceModalOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IGST / CGST+SGST (18%)</span>
                    <span>{formatINR(invoiceModalOrder.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Linehaul Freight</span>
                    <span>
                      {invoiceModalOrder.freightFee === 0 ? 'FREE' : formatINR(invoiceModalOrder.freightFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-display font-extrabold text-[#121316] pt-2 border-t border-[#121316]/15">
                    <span>Grand Total</span>
                    <span>{formatINR(invoiceModalOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
