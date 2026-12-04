import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { api, calculateCartTotals, resolveUnitPrice } from '../lib/api';
import { CartItem, OrderRecord } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, selectedVariant: string | undefined, qty: number) => void;
  onRemoveItem: (productId: string, selectedVariant: string | undefined) => void;
  onClearCart: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onViewOrder: (orderNumber: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
  onViewOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [deliveryMethod, setDeliveryMethod] = useState<'Standard Delivery' | 'Express Delivery'>('Standard Delivery');
  const [paymentMethod, setPaymentMethod] = useState<'UPI / Online' | 'Cash on Delivery' | 'Bank Transfer'>('UPI / Online');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [showBusinessBill, setShowBusinessBill] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, deliveryMethod);
  const freeDeliveryRemaining = Math.max(0, 2500 - totals.subtotal);

  const handleClose = () => {
    setErrorMsg('');
    if (step === 'success') setStep('cart');
    onClose();
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await api.createOrder({
        customerName,
        companyName: showBusinessBill ? companyName : '',
        gstin: showBusinessBill ? gstin : '',
        email,
        phone,
        deliveryAddress,
        city,
        pincode,
        deliveryMethod,
        paymentMethod,
        items: items.map((it) => ({
          productId: it.product.id,
          quantity: it.quantity,
          variant: it.selectedVariant,
        })),
      });
      setCreatedOrder(res.order);
      onOrderCreated(res.order);
      onClearCart();
      setStep('success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 sm:backdrop-blur-xs flex justify-end no-print"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-slate-200 animate-drawer-in"
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="font-bold text-lg text-slate-900">
                {step === 'cart' && `Your Cart (${items.length})`}
                {step === 'checkout' && 'Delivery & Payment Details'}
                {step === 'success' && 'Order Confirmed!'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-900">Your cart is empty</h3>
                  <p className="text-sm text-slate-500 max-w-xs mx-auto">
                    Browse our boxes, courier bags, bubble wrap, or label packs to get started.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Delivery Meter */}
                  <div
                    className={`rounded-xl p-3 text-xs font-medium flex items-center gap-2 border ${
                      freeDeliveryRemaining === 0
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-blue-50 border-blue-200 text-[#1D4ED8]'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>
                      {freeDeliveryRemaining === 0
                        ? 'Free Standard Delivery unlocked on your order!'
                        : `Add ₹${Math.ceil(freeDeliveryRemaining).toLocaleString('en-IN')} more for Free Standard Delivery`}
                    </span>
                  </div>

                  {/* Cart Item Rows */}
                  <div className="space-y-3">
                    {items.map((item) => {
                      const unitPrice = resolveUnitPrice(item.product, item.quantity);
                      const lineTotal = Math.round(unitPrice * item.quantity);
                      return (
                        <div
                          key={`${item.product.id}-${item.selectedVariant || ''}`}
                          className="p-3.5 rounded-2xl border border-slate-200 bg-white flex gap-3.5"
                        >
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-semibold text-sm text-slate-900 leading-snug">
                                {item.product.name}
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.product.id, item.selectedVariant)}
                                aria-label="Remove item"
                                className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {item.selectedVariant && (
                              <div className="text-xs text-slate-500">Option: {item.selectedVariant}</div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1.5">
                              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQty(
                                      item.product.id,
                                      item.selectedVariant,
                                      Math.max(item.product.tiers[0].minQty, item.quantity - item.product.packMultiple)
                                    )
                                  }
                                  className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-bold text-slate-900">
                                  {item.quantity.toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQty(
                                      item.product.id,
                                      item.selectedVariant,
                                      item.quantity + item.product.packMultiple
                                    )
                                  }
                                  className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="text-right">
                                <div className="text-sm font-bold text-slate-900">
                                  ₹{lineTotal.toLocaleString('en-IN')}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  ₹{unitPrice.toFixed(2)} / unit
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Delivery Speed Option */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-700">Delivery Option</div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(['Standard Delivery', 'Express Delivery'] as const).map((mode) => {
                        const active = deliveryMethod === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setDeliveryMethod(mode)}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                              active
                                ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs font-bold">{mode}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {mode === 'Standard Delivery'
                                ? totals.subtotal >= 2500
                                  ? '2–4 Days · FREE'
                                  : '2–4 Days · ₹150'
                                : '1–2 Days · ₹350'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="simple-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 11223"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery Address *</label>
                  <textarea
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House / Shop No, Street, Area, Landmark"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PIN Code *</label>
                    <input
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="400001"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] text-sm focus:outline-none"
                    />
                  </div>
                </div>

                {/* Optional Business GST toggle */}
                <div className="pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showBusinessBill}
                      onChange={(e) => setShowBusinessBill(e.target.checked)}
                      className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span>I need a business GST invoice (optional)</span>
                  </label>

                  {showBusinessBill && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <input
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Business / Store Name"
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#2563EB]"
                      />
                      <input
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value)}
                        placeholder="GSTIN (15 digits)"
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs uppercase focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  )}
                </div>

                {/* Payment Method */}
                <div className="pt-1">
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">Payment Method</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['UPI / Online', 'Cash on Delivery', 'Bank Transfer'] as const).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          paymentMethod === pm
                            ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          )}

          {step === 'success' && createdOrder && (
            <div className="py-6 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="font-bold text-2xl text-slate-900">Thank you for your order!</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Your order has been saved and will appear right away under <strong>My Orders</strong>.
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-left space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order ID</span>
                  <span className="font-bold text-slate-900">{createdOrder.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tracking Code</span>
                  <span className="font-bold text-[#2563EB]">{createdOrder.trackingCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Mode</span>
                  <span className="font-medium text-slate-800">{createdOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <span className="font-semibold text-slate-700">Total Amount</span>
                  <span className="font-extrabold text-slate-900">
                    ₹{createdOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const num = createdOrder.orderNumber;
                    handleClose();
                    onViewOrder(num);
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm cursor-pointer"
                >
                  Track &amp; View Order
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Keep Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Summary */}
        {items.length > 0 && step !== 'success' && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3 shrink-0">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>₹{totals.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>₹{totals.gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery ({deliveryMethod})</span>
                <span className={totals.shippingFee === 0 ? 'text-emerald-600 font-semibold' : ''}>
                  {totals.shippingFee === 0 ? 'FREE' : `₹${totals.shippingFee.toLocaleString('en-IN')}`}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-sm font-bold text-slate-900">Total Payable</span>
              <span className="text-xl font-extrabold text-slate-900">
                ₹{totals.totalAmount.toLocaleString('en-IN')}
              </span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="simple-checkout-form"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <span>Confirm &amp; Place Order · ₹{totals.totalAmount.toLocaleString('en-IN')}</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
