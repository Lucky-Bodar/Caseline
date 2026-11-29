import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Trash2,
  Plus,
  Minus,
  Truck,
  FileText,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Building2,
  Printer,
  Database,
} from 'lucide-react';
import { BuyerAccount, Hub, ManifestItem, OrderRecord } from '../types';
import { formatCompactNumber, formatINR, getActiveTier, getFreightEstimate } from '../lib/format';
import { api } from '../lib/api';

interface ManifestDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: ManifestItem[];
  hubs: Hub[];
  selectedHubCode: string;
  buyerAccount: BuyerAccount | null;
  onUpdateQty: (productId: string, newQty: number, selectedVariant?: string) => void;
  onRemoveItem: (productId: string, selectedVariant?: string) => void;
  onClearManifest: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onTrackOrder: (orderNumber: string, view?: 'tracker' | 'ledger') => void;
}

export const ManifestDrawer: React.FC<ManifestDrawerProps> = ({
  isOpen,
  onClose,
  items,
  hubs,
  selectedHubCode,
  buyerAccount,
  onUpdateQty,
  onRemoveItem,
  onClearManifest,
  onOrderCreated,
  onTrackOrder,
}) => {
  const [step, setStep] = useState<'manifest' | 'checkout' | 'confirmed'>('manifest');
  const [freightMode, setFreightMode] = useState<'PTL_PALLET' | 'FTL_DEDICATED' | 'AIR_EXPEDITE'>('PTL_PALLET');
  const [hubCode, setHubCode] = useState(selectedHubCode || 'BOM-HUB-01');

  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');
  const [poNumber, setPoNumber] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (selectedHubCode) setHubCode(selectedHubCode);
  }, [selectedHubCode]);

  useEffect(() => {
    if (buyerAccount) {
      setCompanyName((v) => v || buyerAccount.companyName);
      setGstin((v) => v || buyerAccount.gstin);
      setContactName((v) => v || buyerAccount.contactName);
      setEmail((v) => v || buyerAccount.email);
      setPhone((v) => v || buyerAccount.phone);
      setDeliveryAddress((v) => v || buyerAccount.defaultAddress);
      setCity((v) => v || buyerAccount.defaultCity);
      setPincode((v) => v || buyerAccount.defaultPincode);
    }
  }, [buyerAccount]);

  const totals = useMemo(() => {
    let subtotal = 0;
    let totalUnits = 0;
    let pallets = 0;
    let weightKg = 0;

    for (const item of items) {
      const tier = getActiveTier(item.product, item.quantity);
      subtotal += tier.unitPrice * item.quantity;
      totalUnits += item.quantity;
      pallets += item.quantity / item.product.palletCapacity;
      weightKg += (item.quantity * item.product.unitWeightGrams) / 1000;
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    const freightFee = getFreightEstimate(subtotal, freightMode);
    const totalAmount = Math.round((subtotal + gstAmount + freightFee) * 100) / 100;

    return {
      subtotal,
      gstAmount,
      freightFee,
      totalAmount,
      totalUnits,
      pallets: Math.max(0.2, Math.round(pallets * 10) / 10),
      weightKg: Math.round(weightKg),
    };
  }, [items, freightMode]);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        companyName,
        gstin,
        poNumber,
        contactName,
        email,
        phone,
        deliveryAddress,
        city,
        pincode,
        hubCode,
        freightMode,
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          variant: i.selectedVariant,
        })),
      });
      setConfirmedOrder(res.order);
      onOrderCreated(res.order);
      onClearManifest();
      setStep('confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-[#121316]/65 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#F4F1EA] h-full flex flex-col border-l border-[#121316]/20 shadow-2xl"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-5 bg-[#121316] text-[#F4F1EA] flex items-center justify-between gap-2 no-print">
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-[#F3B08D] uppercase tracking-wider truncate">
                  B2B Procurement &amp; GST Dispatch
                </div>
                <h2 className="font-display font-bold text-lg sm:text-xl leading-tight">
                  {step === 'confirmed'
                    ? 'Tax Invoice & Order Saved'
                    : step === 'checkout'
                    ? 'Corporate Billing & Dock Routing'
                    : `Bulk Dispatch Manifest (${items.length})`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (step === 'confirmed') setStep('manifest');
                  onClose();
                }}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {step === 'confirmed' && confirmedOrder ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <div className="p-5 rounded-2xl bg-[#245740] text-white space-y-2 shadow-lg">
                    <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#B7F0D1]">
                      <CheckCircle2 className="w-4 h-4" /> SAVED TO BACKEND SQLITE LEDGER
                    </div>
                    <div className="font-display font-extrabold text-2xl">
                      {confirmedOrder.orderNumber}
                    </div>
                    <div className="text-xs font-mono opacity-90">
                      Tracking AWB: <strong>{confirmedOrder.trackingCode}</strong> · Hub:{' '}
                      {confirmedOrder.hubCode}
                    </div>
                  </div>

                  {/* Printable Tax Proforma Card */}
                  <div className="bg-white rounded-2xl p-5 border border-[#121316]/15 space-y-3 text-xs shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#121316]/12 pb-2.5">
                      <div>
                        <div className="font-display font-extrabold text-base text-[#121316]">
                          CASELINE SUPPLY &amp; TRANSIT LLP
                        </div>
                        <div className="text-[10px] font-mono text-[#121316]/55">
                          TAX PROFORMA INVOICE · {confirmedOrder.orderNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="no-print px-2.5 py-1.5 rounded-lg bg-[#EAE4D7] hover:bg-[#121316] hover:text-white text-[11px] font-mono font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print Invoice
                      </button>
                    </div>

                    <div className="flex justify-between font-mono border-b border-[#121316]/10 pb-2">
                      <span className="text-[#121316]/55">BUYER / GSTIN</span>
                      <span className="font-bold text-right">
                        {confirmedOrder.companyName} ({confirmedOrder.gstin})
                      </span>
                    </div>
                    <div className="flex justify-between font-mono border-b border-[#121316]/10 pb-2">
                      <span className="text-[#121316]/55">PO # / CONTACT</span>
                      <span className="font-semibold text-right">
                        {confirmedOrder.poNumber} · {confirmedOrder.contactName}
                      </span>
                    </div>
                    <div className="flex justify-between font-mono border-b border-[#121316]/10 pb-2">
                      <span className="text-[#121316]/55">DOCK ADDRESS</span>
                      <span className="font-semibold text-right">
                        {confirmedOrder.deliveryAddress}, {confirmedOrder.city} - {confirmedOrder.pincode}
                      </span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {confirmedOrder.items.map((it, idx) => (
                        <div key={`${it.sku}-${idx}`} className="flex justify-between gap-2">
                          <span className="text-[#121316]/85">
                            {formatCompactNumber(it.quantity)} × {it.name}
                          </span>
                          <span className="font-mono font-semibold shrink-0">
                            {formatINR(it.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#121316]/12 pt-3 space-y-1 font-mono">
                      <div className="flex justify-between">
                        <span>Subtotal (Ex-Works)</span>
                        <span>{formatINR(confirmedOrder.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>GST (18% Tax Credit)</span>
                        <span>{formatINR(confirmedOrder.gstAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Freight ({confirmedOrder.freightMode})</span>
                        <span>
                          {confirmedOrder.freightFee === 0 ? 'FREE' : formatINR(confirmedOrder.freightFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-[#121316] pt-1">
                        <span>GRAND TOTAL</span>
                        <span>{formatINR(confirmedOrder.totalAmount)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 no-print">
                    <button
                      type="button"
                      onClick={() => {
                        onTrackOrder(confirmedOrder.orderNumber, 'ledger');
                        setStep('manifest');
                        onClose();
                      }}
                      className="py-3 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Database className="w-4 h-4" /> View in Backend Orders
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTrackOrder(confirmedOrder.orderNumber, 'tracker');
                        setStep('manifest');
                        onClose();
                      }}
                      className="py-3 rounded-xl bg-[#121316] hover:bg-[#23252B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Track Live Consignment
                    </button>
                  </div>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Truck className="w-10 h-10 mx-auto text-[#121316]/30" />
                  <h3 className="font-display font-bold text-lg text-[#121316]">
                    Your bulk dispatch manifest is empty
                  </h3>
                  <p className="text-xs text-[#121316]/60 max-w-xs mx-auto">
                    Stage carton lots, courier bags, zip-lock pouches, or pallet stretch wrap from the catalog to unlock contract freight pricing.
                  </p>
                </div>
              ) : step === 'manifest' ? (
                <>
                  {/* Free PTL Progress */}
                  <div className="bg-white rounded-xl p-4 border border-[#121316]/12">
                    <div className="flex justify-between text-[11px] font-mono mb-1.5">
                      <span>PTL PALLET FREIGHT THRESHOLD</span>
                      <span className="font-bold text-[#245740]">
                        {totals.subtotal >= 25000
                          ? 'FREE PTL FREIGHT UNLOCKED'
                          : `ADD ${formatINR(25000 - totals.subtotal)} FOR FREE PTL`}
                      </span>
                    </div>
                    <div className="h-2 bg-[#EAE4D7] rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${Math.min(100, (totals.subtotal / 25000) * 100)}%` }}
                        className="h-full bg-[#245740]"
                      />
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="space-y-3">
                    {items.map(({ product, quantity, selectedVariant }) => {
                      const tier = getActiveTier(product, quantity);
                      return (
                        <motion.div
                          key={`${product.id}-${selectedVariant || 'std'}`}
                          layout
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -14 }}
                          className="bg-white p-4 rounded-xl border border-[#121316]/12 flex gap-3.5 shadow-sm"
                        >
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-16 h-16 rounded-lg object-cover border border-[#121316]/10 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[10px] font-mono text-[#D94E28] font-bold">
                                  {product.sku} · {tier.label}
                                  {selectedVariant ? ` · ${selectedVariant}` : ''}
                                </div>
                                <h4 className="font-display font-bold text-sm text-[#121316] leading-snug">
                                  {product.name}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(product.id, selectedVariant)}
                                className="p-1 text-[#121316]/40 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center border border-[#121316]/15 rounded-lg bg-[#F4F1EA]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQty(
                                      product.id,
                                      Math.max(product.tiers[0].minQty, quantity - product.packMultiple),
                                      selectedVariant
                                    )
                                  }
                                  className="px-2 py-1 hover:bg-[#EAE4D7] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2.5 text-xs font-mono font-bold">
                                  {formatCompactNumber(quantity)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQty(product.id, quantity + product.packMultiple, selectedVariant)
                                  }
                                  className="px-2 py-1 hover:bg-[#EAE4D7] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="text-right">
                                <div className="text-[10px] font-mono text-[#121316]/55">
                                  {formatINR(tier.unitPrice)} / unit
                                </div>
                                <div className="font-display font-bold text-sm text-[#121316]">
                                  {formatINR(tier.unitPrice * quantity)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Freight & Hub Selection */}
                  <div className="bg-white p-4 rounded-xl border border-[#121316]/12 space-y-3">
                    <div className="text-[11px] font-mono uppercase font-bold text-[#121316]/65">
                      Dispatch Corridor &amp; Freight Mode
                    </div>
                    <select
                      value={hubCode}
                      onChange={(e) => setHubCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F4F1EA] border border-[#121316]/15 text-xs font-semibold"
                    >
                      {hubs.map((h) => (
                        <option key={h.code} value={h.code}>
                          {h.code} — {h.city} ({h.cutoffTime})
                        </option>
                      ))}
                    </select>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'PTL_PALLET', title: 'PTL Pallet', sub: 'Free > ₹25k' },
                        { id: 'FTL_DEDICATED', title: 'FTL Truck', sub: 'Free > ₹95k' },
                        { id: 'AIR_EXPEDITE', title: 'Air Priority', sub: '24–36h SLA' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setFreightMode(m.id as typeof freightMode)}
                          className={`p-2 rounded-lg border text-left text-xs cursor-pointer ${
                            freightMode === m.id
                              ? 'bg-[#121316] text-white border-[#121316]'
                              : 'bg-[#F4F1EA] text-[#121316] border-[#121316]/10'
                          }`}
                        >
                          <div className="font-bold">{m.title}</div>
                          <div className="text-[10px] font-mono opacity-75">{m.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-3.5">
                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {error}
                    </div>
                  )}
                  <div className="p-3.5 rounded-xl bg-[#EAE4D7] border border-[#121316]/10 flex items-center gap-2 text-xs">
                    <Building2 className="w-4 h-4 text-[#245740] shrink-0" />
                    <span>
                      GST Input Tax Credit (18%) &amp; e-Waybill automatically generated and logged to Backend Orders.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">Company Name *</label>
                      <input
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">GSTIN (15-digit)</label>
                      <input
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value)}
                        placeholder="27AABCV4829L1Z5"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs font-mono uppercase"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">Purchase Order (PO #)</label>
                      <input
                        value={poNumber}
                        onChange={(e) => setPoNumber(e.target.value)}
                        placeholder="PO/2026/001"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">Buyer Contact Name *</label>
                      <input
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">Billing Email *</label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">Dispatch Phone *</label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase mb-1">
                      Warehouse / Receiving Dock Address *
                    </label>
                    <input
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Gate #, Industrial Park / Plot"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">City &amp; State *</label>
                      <input
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase mb-1">Pincode *</label>
                      <input
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs font-mono"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && step !== 'confirmed' && (
              <div className="p-4 sm:p-6 bg-white border-t border-[#121316]/15 space-y-3 no-print">
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between gap-2 text-[#121316]/65">
                    <span>Units / Pallets / Weight</span>
                    <span className="text-right">
                      {formatCompactNumber(totals.totalUnits)} pcs · {totals.pallets} PLT ·{' '}
                      {formatCompactNumber(totals.weightKg)} kg
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Ex-Works Subtotal</span>
                    <span>{formatINR(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>GST (18% Tax Credit)</span>
                    <span>{formatINR(totals.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Linehaul Freight</span>
                    <span className="text-[#245740] font-bold">
                      {totals.freightFee === 0 ? 'FREE' : formatINR(totals.freightFee)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-sm sm:text-base font-display font-extrabold text-[#121316] pt-1.5 border-t border-[#121316]/10">
                    <span>Total Payable (Incl. GST)</span>
                    <span>{formatINR(totals.totalAmount)}</span>
                  </div>
                </div>

                {step === 'manifest' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3 sm:py-3.5 px-3 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>Proceed to GST Billing &amp; Dock Routing</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                ) : (
                  <div className="flex flex-wrap sm:flex-nowrap gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('manifest')}
                      className="px-4 py-3 rounded-xl border border-[#121316]/20 text-xs font-semibold cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="checkout-form"
                      disabled={submitting}
                      className="flex-1 min-w-0 py-3 px-3 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Dispatching Order...
                        </>
                      ) : (
                        <>
                          Confirm Bulk Order &amp; Generate PO <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
