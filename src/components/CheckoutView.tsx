import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { api, calculateCartTotals, resolveUnitPrice } from '../lib/api';
import { CartItem, OrderRecord } from '../types';

interface CheckoutViewProps {
  items: CartItem[];
  onGoHome: () => void;
  onGoBack: () => void;
  onBackToCart: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onClearCart: () => void;
  onViewOrders: (orderNumber: string) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  onGoHome,
  onGoBack,
  onBackToCart,
  onOrderCreated,
  onClearCart,
  onViewOrders,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [gstin, setGstin] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'Standard Delivery' | 'Express Delivery'>('Standard Delivery');
  const [paymentMethod, setPaymentMethod] = useState<'UPI / Online' | 'Cash on Delivery' | 'Bank Transfer'>('UPI / Online');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const totals = calculateCartTotals(items, deliveryMethod);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await api.createOrder({
        customerName,
        companyName,
        gstin,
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
      setConfirmedOrder(res.order);
      onOrderCreated(res.order);
      onClearCart();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white min-h-[65vh]">
      <div className="bg-[#DAE5F4] py-2 px-3 text-center text-[11px] sm:text-xs text-gray-900">
        <strong className="font-bold">B2B INVOICE:</strong> Enter your optional GST Number below for GST credit claim !
      </div>

      {/* Breadcrumb */}
      <div className="bg-[#FAFAFA] border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-2 text-[11px] text-gray-500 flex flex-wrap items-center gap-1.5">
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
          <button type="button" onClick={onBackToCart} className="hover:text-black cursor-pointer">
            YOUR CART
          </button>
          <span>|</span>
          <span className="font-semibold text-gray-800 uppercase">CHECKOUT</span>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 py-8 sm:py-10">
        {confirmedOrder ? (
          <div className="max-w-lg mx-auto border border-gray-200 bg-[#FAFAFA] p-6 sm:p-8 text-center space-y-5 animate-modal-pop">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <div>
              <h1 className="text-xl font-bold text-gray-900 uppercase">Order Placed Successfully!</h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Your order is saved in our system and is ready for dispatch.
              </p>
            </div>
            <div className="bg-white border border-gray-200 p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Order Number:</span>
                <span className="font-bold text-gray-900">{confirmedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tracking Code:</span>
                <span className="font-bold text-[#2B82C9]">{confirmedOrder.trackingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Mode:</span>
                <span>{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-100 font-bold text-sm">
                <span>Total Amount:</span>
                <span>Rs. {confirmedOrder.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => onViewOrders(confirmedOrder.orderNumber)}
                className="flex-1 py-3 bg-black hover:bg-[#2B82C9] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                VIEW &amp; TRACK ORDER
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="flex-1 py-3 border border-gray-300 bg-white text-xs font-bold uppercase tracking-wider text-gray-800 cursor-pointer"
              >
                BACK TO HOME
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <p className="text-sm text-gray-500">Your cart is empty.</p>
            <button
              type="button"
              onClick={onGoHome}
              className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              SHOP PACKAGING
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Checkout Form */}
            <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-5">
              <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900 border-b border-gray-200 pb-3">
                SHIPPING &amp; BILLING DETAILS
              </h1>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 11223"
                    className="w-full px-3.5 py-2.5 border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">Delivery Address *</label>
                  <textarea
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House / Office / Shop Number, Street, Area"
                    className="w-full px-3.5 py-2.5 border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full px-3.5 py-2.5 border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">PIN Code *</label>
                  <input
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="400001"
                    className="w-full px-3.5 py-2.5 border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                  />
                </div>

                {/* B2B GSTIN Fields matching Blue Banner */}
                <div className="sm:col-span-2 bg-[#F2F6FC] border border-[#CFDFF2] p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#1E3A8A]">
                    B2B GST Tax Credit Claim (Optional)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Business / Company Name"
                      className="px-3 py-2 bg-white border border-gray-300 focus:outline-none focus:border-[#2B82C9]"
                    />
                    <input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      placeholder="GST Number (15 Digits)"
                      className="px-3 py-2 bg-white border border-gray-300 uppercase focus:outline-none focus:border-[#2B82C9]"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="font-semibold text-gray-700 mb-1.5">Shipping Method</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(['Standard Delivery', 'Express Delivery'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDeliveryMethod(m)}
                        className={`px-3 py-2.5 border text-left cursor-pointer ${
                          deliveryMethod === m
                            ? 'bg-black border-black text-white'
                            : 'bg-white border-gray-300 text-gray-800'
                        }`}
                      >
                        <div className="font-bold">{m}</div>
                        <div className="text-[10px] opacity-80">
                          {m === 'Standard Delivery' ? 'FREE SHIPPING (2–4 Days)' : 'Rs. 350 (Priority 1–2 Days)'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="font-semibold text-gray-700 mb-1.5">Payment Option</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['UPI / Online', 'Cash on Delivery', 'Bank Transfer'] as const).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        className={`px-3 py-2.5 border font-semibold cursor-pointer ${
                          paymentMethod === pm
                            ? 'bg-black border-black text-white'
                            : 'bg-white border-gray-300 text-gray-800'
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 bg-black hover:bg-[#2B82C9] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{busy ? 'PLACING ORDER...' : `COMPLETE ORDER · RS. ${totals.totalAmount.toLocaleString('en-IN')}`}</span>
              </button>
            </form>

            {/* Right Order Summary */}
            <div className="lg:col-span-5 bg-[#F7F7F7] p-4 sm:p-6 space-y-4 border border-gray-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-2.5">
                ORDER SUMMARY ({items.length})
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((it) => {
                  const unit = resolveUnitPrice(it.product, it.quantity);
                  const total = Math.round(unit * it.quantity);
                  return (
                    <div
                      key={`${it.product.id}-${it.selectedVariant || ''}`}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={it.product.imageUrl}
                          alt={it.product.name}
                          className="w-11 h-11 object-cover border border-gray-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-gray-900 truncate">{it.product.name}</div>
                          <div className="text-[11px] text-gray-500">
                            {it.quantity} Pcs {it.selectedVariant ? `· ${it.selectedVariant}` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="font-semibold text-gray-900 shrink-0">
                        Rs. {total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-gray-200 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal (Taxes Included)</span>
                  <span>Rs. {totals.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Included 18% GST Component</span>
                  <span>Rs. {totals.gstAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping ({deliveryMethod})</span>
                  <span className="font-semibold text-emerald-700">
                    {totals.shippingFee === 0 ? 'FREE' : `Rs. ${totals.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>TOTAL</span>
                  <span>RS. {totals.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
