import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Package, Printer, RefreshCw, Search, Truck, X } from 'lucide-react';
import { api } from '../lib/api';
import { OrderRecord } from '../types';

interface OrdersViewProps {
  recentOrders: OrderRecord[];
  highlightedOrderNumber: string;
  onGoHome: () => void;
  onGoBack: () => void;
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

export const OrdersView: React.FC<OrdersViewProps> = ({
  recentOrders,
  highlightedOrderNumber,
  onGoHome,
  onGoBack,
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
      const match = recentOrders.find(
        (o) =>
          o.orderNumber.toUpperCase() === q.toUpperCase() ||
          o.trackingCode.toUpperCase() === q.toUpperCase()
      );
      if (match) setTrackedOrder(match);
      else setTrackError(`No order found for "${q}". Try ORD-2026-101.`);
    }
  };

  const handleAdvance = async (orderNumber: string) => {
    setAdvancingId(orderNumber);
    try {
      const res = await api.advanceOrderStatus(orderNumber);
      onOrderUpdated(res.order);
      if (trackedOrder?.orderNumber === res.order.orderNumber) {
        setTrackedOrder(res.order);
      }
    } catch {
      // ignore if offline
    } finally {
      setAdvancingId('');
    }
  };

  const trackedKey = trackedOrder ? normalizeStatusKey(trackedOrder.status) : 'ORDER_PLACED';
  const stepIndex = Math.max(0, STEPS.findIndex((s) => s.key === trackedKey));

  return (
    <div className="bg-white min-h-[65vh]">
      <div className="bg-[#FAFAFA] border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-2.5 text-[11px] text-gray-500 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-black mr-1.5 pr-2 border-r border-gray-300 cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back</span>
          </button>
          <button type="button" onClick={onGoHome} className="hover:text-black cursor-pointer">
            Home
          </button>
          <span>|</span>
          <span className="font-semibold text-gray-800 uppercase">MY ORDERS &amp; TRACKING</span>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900">
              MY ORDERS &amp; LIVE TRACKING
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              All checkout orders placed on CASELINE are saved in the backend and displayed below.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshOrders}
            className="self-start sm:self-auto px-3.5 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh List</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Track Box */}
          <div className="lg:col-span-5 bg-[#FAFAFA] border border-gray-200 p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#2B82C9]" />
              <span>Track Consignment</span>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTrack();
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  placeholder="Enter ORD-... or TRK-..."
                  className="w-full pl-8 pr-3 py-2 bg-white border border-gray-300 text-xs focus:outline-none focus:border-[#2B82C9]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-black hover:bg-[#2B82C9] text-white text-xs font-bold uppercase cursor-pointer"
              >
                Track
              </button>
            </form>
            {trackError && <div className="text-xs text-rose-600">{trackError}</div>}

            {trackedOrder && (
              <div className="bg-white border border-gray-200 p-4 space-y-4">
                <div className="flex justify-between items-start gap-2 border-b border-gray-100 pb-2.5 text-xs">
                  <div>
                    <div className="font-bold text-gray-900">{trackedOrder.orderNumber}</div>
                    <div className="text-[11px] text-gray-500">{trackedOrder.trackingCode}</div>
                  </div>
                  <span className="px-2 py-0.5 bg-[#EAF3FC] text-[#1E3A8A] text-[10px] font-bold uppercase">
                    {trackedKey.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {STEPS.map((st, idx) => (
                    <div key={st.key} className="space-y-1">
                      <div
                        className={`h-1.5 ${idx <= stepIndex ? 'bg-[#2B82C9]' : 'bg-gray-200'}`}
                      />
                      <div
                        className={`text-[10px] font-semibold ${
                          idx <= stepIndex ? 'text-gray-900' : 'text-gray-400'
                        }`}
                      >
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto text-xs">
                  {trackedOrder.trackingEvents.map((ev, i) => (
                    <div key={i} className="flex gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-900">{ev.detail}</div>
                        <div className="text-[10px] text-gray-400">
                          {ev.timestamp} · {ev.location}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Orders Ledger */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#2B82C9]" />
              <span>Order Ledger ({recentOrders.length})</span>
            </h2>

            {recentOrders.map((ord) => {
              const isDelivered = normalizeStatusKey(ord.status) === 'DELIVERED';
              return (
                <div
                  key={ord.orderNumber}
                  className="border border-gray-200 bg-white p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-gray-900">{ord.orderNumber}</span>
                      <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-semibold uppercase">
                        {normalizeStatusKey(ord.status).replace('_', ' ')}
                      </span>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        {ord.customerName}
                        {ord.gstin ? ` · GSTIN: ${ord.gstin}` : ''} · {ord.city} ({ord.pincode}) ·{' '}
                        {ord.paymentMethod}
                      </div>
                    </div>
                    <div className="font-bold text-sm text-[#1E3A8A]">
                      Rs. {ord.totalAmount.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {ord.items.map((it, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-gray-50 border border-gray-200 text-[11px] text-gray-700"
                      >
                        {it.quantity}× {it.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchCode(ord.orderNumber);
                        setTrackedOrder(ord);
                      }}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 font-semibold text-[11px] cursor-pointer"
                    >
                      Track
                    </button>
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(ord)}
                      className="px-3 py-1.5 border border-gray-300 hover:bg-gray-50 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3 h-3" /> Print Receipt
                    </button>
                    {!isDelivered && (
                      <button
                        type="button"
                        disabled={advancingId === ord.orderNumber}
                        onClick={() => handleAdvance(ord.orderNumber)}
                        className="sm:ml-auto px-3 py-1.5 bg-[#EAF3FC] text-[#1E3A8A] font-semibold text-[11px] cursor-pointer"
                      >
                        {advancingId === ord.orderNumber ? 'Updating...' : 'Advance Step →'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {receiptOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3.5"
          onClick={() => setReceiptOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-gray-200 p-5 sm:p-6 shadow-2xl space-y-4 animate-modal-pop max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start border-b border-gray-200 pb-3">
              <div>
                <div className="font-bold text-base text-gray-900">CASELINE Order Tax Receipt</div>
                <div className="text-[11px] text-gray-500">Caseline Supply &amp; Transit LLP</div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="p-1 text-gray-500 hover:text-black cursor-pointer no-print"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-3">
              <div>
                <div className="text-gray-400">Order No.</div>
                <div className="font-bold">{receiptOrder.orderNumber}</div>
              </div>
              <div>
                <div className="text-gray-400">Tracking Code</div>
                <div className="font-bold">{receiptOrder.trackingCode}</div>
              </div>
              <div className="col-span-2">
                <div className="text-gray-400">Billed &amp; Shipped To</div>
                <div className="font-semibold">
                  {receiptOrder.customerName}
                  {receiptOrder.gstin ? ` (GSTIN: ${receiptOrder.gstin})` : ''}
                </div>
                <div className="text-gray-600">
                  {receiptOrder.deliveryAddress}, {receiptOrder.city} — {receiptOrder.pincode}
                </div>
              </div>
            </div>
            <div className="divide-y divide-gray-100 text-xs">
              {receiptOrder.items.map((it, idx) => (
                <div key={idx} className="py-2 flex justify-between gap-2">
                  <div>
                    <div className="font-medium">{it.name}</div>
                    <div className="text-[11px] text-gray-400">
                      {it.quantity} × Rs. {it.unitPrice.toFixed(2)}
                    </div>
                  </div>
                  <div className="font-bold">Rs. {it.lineTotal.toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span>Subtotal (Taxes Included)</span>
                <span>Rs. {receiptOrder.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{receiptOrder.shippingFee === 0 ? 'FREE' : `Rs. ${receiptOrder.shippingFee}`}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1">
                <span>Total</span>
                <span>Rs. {receiptOrder.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-black text-white text-xs font-bold uppercase cursor-pointer"
              >
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="px-4 py-2.5 border border-gray-300 text-xs font-bold uppercase cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
