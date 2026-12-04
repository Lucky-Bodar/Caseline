import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Package,
  Printer,
  RefreshCw,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { OrderRecord } from '../types';

interface OrdersSectionProps {
  recentOrders: OrderRecord[];
  highlightedOrderNumber: string;
  onRefreshOrders: () => void;
  onOrderUpdated: (order: OrderRecord) => void;
}

const STEPS = [
  { key: 'ORDER_PLACED', label: 'Placed' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function normalizeStatusKey(raw: string): string {
  if (raw === 'MANIFEST_CONFIRMED') return 'ORDER_PLACED';
  if (raw === 'PALLETIZED') return 'PACKED';
  if (raw === 'IN_TRANSIT_LINEHAUL') return 'SHIPPED';
  if (raw === 'DELIVERED_DOCK_SIGNED') return 'DELIVERED';
  return raw;
}

function getStatusBadge(status: string) {
  const s = normalizeStatusKey(status);
  if (s === 'DELIVERED') {
    return { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (s === 'SHIPPED') {
    return { label: 'On the Way', cls: 'bg-blue-50 text-[#1D4ED8] border-blue-200' };
  }
  if (s === 'PACKED') {
    return { label: 'Packed & Ready', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  return { label: 'Order Placed', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
}

export const OrdersSection: React.FC<OrdersSectionProps> = ({
  recentOrders,
  highlightedOrderNumber,
  onRefreshOrders,
  onOrderUpdated,
}) => {
  const [searchCode, setSearchCode] = useState(highlightedOrderNumber || 'ORD-2026-101');
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackError, setTrackError] = useState('');
  const [receiptOrder, setReceiptOrder] = useState<OrderRecord | null>(null);
  const [advancingId, setAdvancingId] = useState('');

  useEffect(() => {
    if (highlightedOrderNumber) {
      setSearchCode(highlightedOrderNumber);
      handleTrack(highlightedOrderNumber);
    } else if (recentOrders.length > 0 && !trackedOrder) {
      setTrackedOrder(recentOrders[0]);
      setSearchCode(recentOrders[0].orderNumber);
    }
  }, [highlightedOrderNumber, recentOrders]);

  const handleTrack = async (codeOverride?: string) => {
    const q = (codeOverride ?? searchCode).trim();
    if (!q) return;
    setTrackError('');
    try {
      const res = await api.trackOrder(q);
      setTrackedOrder(res.order);
    } catch {
      const localMatch = recentOrders.find(
        (o) =>
          o.orderNumber.toUpperCase() === q.toUpperCase() ||
          o.trackingCode.toUpperCase() === q.toUpperCase()
      );
      if (localMatch) {
        setTrackedOrder(localMatch);
      } else {
        setTrackError(`No order found for "${q}". Try one of your recent order IDs below.`);
      }
    }
  };

  const handleAdvanceStatus = async (orderNumber: string) => {
    setAdvancingId(orderNumber);
    try {
      const res = await api.advanceOrderStatus(orderNumber);
      onOrderUpdated(res.order);
      if (trackedOrder?.orderNumber === res.order.orderNumber) {
        setTrackedOrder(res.order);
      }
    } catch {
      // keep silent if offline snapshot
    } finally {
      setAdvancingId('');
    }
  };

  const trackedStatusKey = trackedOrder ? normalizeStatusKey(trackedOrder.status) : 'ORDER_PLACED';
  const currentStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === trackedStatusKey)
  );

  return (
    <section id="orders" className="py-12 sm:py-16 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-10">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
              My Orders &amp; Live Tracking
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Every order placed on our store appears right here immediately with live status &amp; printable bill.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshOrders}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Orders</span>
          </button>
        </div>

        {/* Two Column Grid: Left Tracker, Right Recent Orders Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Track by Order Number */}
          <div className="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-5">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#2563EB]" />
                <span>Track Delivery Status</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTrack();
                }}
                className="flex gap-2 mt-3"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    value={searchCode}
                    onChange={(e) => setSearchCode(e.target.value)}
                    placeholder="Enter Order ID (e.g. ORD-2026-101)"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer shrink-0"
                >
                  Track
                </button>
              </form>
              {trackError && <p className="text-xs text-rose-600 mt-2">{trackError}</p>}
            </div>

            {trackedOrder && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{trackedOrder.orderNumber}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Tracking Code: {trackedOrder.trackingCode}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      getStatusBadge(trackedOrder.status).cls
                    }`}
                  >
                    {getStatusBadge(trackedOrder.status).label}
                  </span>
                </div>

                {/* 4-Step Delivery Stepper */}
                <div className="grid grid-cols-4 gap-2 text-center">
                  {STEPS.map((st, idx) => {
                    const done = idx <= currentStepIdx;
                    return (
                      <div key={st.key} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            done ? 'bg-[#2563EB]' : 'bg-slate-200'
                          }`}
                        />
                        <div
                          className={`text-[11px] font-semibold ${
                            done ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {st.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery Destination & Timeline */}
                <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 space-y-1">
                  <div>
                    <span className="text-slate-400">Deliver to:</span>{' '}
                    <strong className="text-slate-800">{trackedOrder.customerName}</strong>
                  </div>
                  <div>
                    {trackedOrder.deliveryAddress}, {trackedOrder.city} — {trackedOrder.pincode}
                  </div>
                </div>

                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {trackedOrder.trackingEvents.map((ev, i) => (
                    <div key={i} className="flex gap-2.5 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-slate-800">{ev.detail}</div>
                        <div className="text-[11px] text-slate-400">
                          {ev.timestamp} · {ev.location}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Backend Orders List */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-[#2563EB]" />
                <span>Placed Orders ({recentOrders.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Live Database Records</span>
            </div>

            {recentOrders.length === 0 ? (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                No orders placed yet. Add items to your cart and place a quick order to see it here!
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((ord) => {
                  const badge = getStatusBadge(ord.status);
                  const isDelivered = normalizeStatusKey(ord.status) === 'DELIVERED';
                  return (
                    <div
                      key={ord.orderNumber}
                      className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-slate-300 transition-colors space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm sm:text-base text-slate-900">
                              {ord.orderNumber}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {ord.customerName}
                            {ord.companyName && ord.companyName !== ord.customerName
                              ? ` (${ord.companyName})`
                              : ''}{' '}
                            · {ord.city} ({ord.pincode}) · {ord.paymentMethod}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-extrabold text-base text-slate-900">
                            ₹{ord.totalAmount.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {ord.items.length} item(s) · {ord.deliveryMethod}
                          </div>
                        </div>
                      </div>

                      {/* Ordered Items Summary */}
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {ord.items.map((it, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"
                          >
                            {it.quantity}× {it.name}
                          </span>
                        ))}
                      </div>

                      {/* Simple Row Actions */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchCode(ord.orderNumber);
                            setTrackedOrder(ord);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Track Steps
                        </button>

                        <button
                          type="button"
                          onClick={() => setReceiptOrder(ord)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>

                        {!isDelivered && (
                          <button
                            type="button"
                            disabled={advancingId === ord.orderNumber}
                            onClick={() => handleAdvanceStatus(ord.orderNumber)}
                            className="sm:ml-auto px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
                          >
                            {advancingId === ord.orderNumber ? 'Updating...' : 'Advance Delivery Step →'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Printable Simple Order Receipt Modal */}
      {receiptOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3.5 sm:p-4"
          onClick={() => setReceiptOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto animate-modal-pop"
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="font-extrabold text-lg text-slate-900">CASELINE Order Receipt</div>
                <div className="text-xs text-slate-500">Caseline Supply &amp; Transit LLP</div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer no-print"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl">
              <div>
                <div className="text-slate-400">Order No.</div>
                <div className="font-bold text-slate-900">{receiptOrder.orderNumber}</div>
              </div>
              <div>
                <div className="text-slate-400">Tracking Code</div>
                <div className="font-bold text-slate-900">{receiptOrder.trackingCode}</div>
              </div>
              <div>
                <div className="text-slate-400">Customer</div>
                <div className="font-semibold text-slate-800">{receiptOrder.customerName}</div>
                {receiptOrder.gstin && (
                  <div className="text-slate-500">GSTIN: {receiptOrder.gstin}</div>
                )}
              </div>
              <div>
                <div className="text-slate-400">Ship To</div>
                <div className="text-slate-700">
                  {receiptOrder.deliveryAddress}, {receiptOrder.city} — {receiptOrder.pincode}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {receiptOrder.items.map((it, idx) => (
                <div key={idx} className="py-2 flex justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-800">{it.name}</div>
                    <div className="text-slate-400">
                      {it.quantity} × ₹{it.unitPrice.toFixed(2)}
                    </div>
                  </div>
                  <div className="font-bold text-slate-900">
                    ₹{it.lineTotal.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{receiptOrder.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (18%)</span>
                <span>₹{receiptOrder.gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span>
                  {receiptOrder.shippingFee === 0
                    ? 'FREE'
                    : `₹${receiptOrder.shippingFee.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1">
                <span>Total Paid / Payable</span>
                <span>₹{receiptOrder.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
