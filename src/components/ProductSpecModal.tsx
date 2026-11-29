import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, Layers, Truck, ShieldCheck, Plus, Minus, Heart } from 'lucide-react';
import { Product } from '../types';
import { formatCompactNumber, formatINR, getActiveTier } from '../lib/format';

interface ProductSpecModalProps {
  product: Product | null;
  showGstIncluded: boolean;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onClose: () => void;
  onAddToManifest: (product: Product, qty: number, variant?: string) => void;
}

export const ProductSpecModal: React.FC<ProductSpecModalProps> = ({
  product,
  showGstIncluded,
  isSaved,
  onToggleSave,
  onClose,
  onAddToManifest,
}) => {
  const [customQty, setCustomQty] = useState<number>(0);
  const [activePhoto, setActivePhoto] = useState<'primary' | 'secondary'>('primary');
  const [selectedVariant, setSelectedVariant] = useState<string>('');

  if (!product) return null;

  const gstFactor = showGstIncluded ? 1.18 : 1;

  const activeVariant =
    selectedVariant && product.variants?.includes(selectedVariant)
      ? selectedVariant
      : product.variants?.[0] || '';

  const effectiveQty = customQty > 0 ? customQty : product.tiers[1]?.minQty || product.tiers[0].minQty;
  const activeTier = getActiveTier(product, effectiveQty);
  const palletCount = Math.max(1, Math.ceil(effectiveQty / product.palletCapacity));
  const totalWeightKg = ((effectiveQty * product.unitWeightGrams) / 1000).toFixed(1);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121316]/70 backdrop-blur-sm overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto bg-[#F4F1EA] rounded-2xl border border-[#121316]/20 shadow-2xl my-auto"
        >
          {/* Dedicated Top Bar so Close button never overlaps Save SKU on mobile */}
          <div className="sticky top-0 z-20 px-4 py-3 bg-[#121316] text-white flex items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold tracking-wider truncate">
              {product.sku} · {product.categoryName}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  isSaved ? 'bg-[#D94E28] text-white' : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-[#D94E28] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Gallery & Engineering Telemetry */}
            <div className="lg:col-span-5 bg-[#EAE4D7] p-4 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#121316]/12">
              <div>
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#121316]/15 bg-white">
                  <motion.img
                    key={activePhoto}
                    initial={{ opacity: 0.3, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                    src={activePhoto === 'primary' ? product.imageUrl : product.secondaryImageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#121316] text-white text-[10px] font-mono font-bold">
                    {product.sku}
                  </span>
                </div>

                {/* Switcher */}
                <div className="grid grid-cols-2 gap-2.5 mt-3">
                  <button
                    type="button"
                    onClick={() => setActivePhoto('primary')}
                    className={`h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activePhoto === 'primary' ? 'border-[#D94E28]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={product.imageUrl} alt="Primary view" className="w-full h-full object-cover" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhoto('secondary')}
                    className={`h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activePhoto === 'secondary' ? 'border-[#D94E28]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={product.secondaryImageUrl} alt="Warehouse context view" className="w-full h-full object-cover" />
                  </button>
                </div>
              </div>

              {/* Technical Datasheet Table */}
              <div className="mt-5 bg-white rounded-xl p-4 border border-[#121316]/10 space-y-2 text-xs font-mono">
                <div className="text-[10px] text-[#D94E28] font-bold uppercase tracking-wider mb-1">
                  Engineering Datasheet
                </div>
                <div className="flex justify-between gap-2 border-b border-[#121316]/8 pb-1.5">
                  <span className="text-[#121316]/55">Material</span>
                  <span className="font-semibold text-right">{product.specMaterial}</span>
                </div>
                <div className="flex justify-between gap-2 border-b border-[#121316]/8 pb-1.5">
                  <span className="text-[#121316]/55">Dimensions</span>
                  <span className="font-semibold text-right">{product.specDimensions}</span>
                </div>
                <div className="flex justify-between gap-2 border-b border-[#121316]/8 pb-1.5">
                  <span className="text-[#121316]/55">Strength</span>
                  <span className="font-semibold text-right">{product.specStrength}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#121316]/55">Pallet Fit</span>
                  <span className="font-semibold text-right">
                    {formatCompactNumber(product.palletCapacity)} units / pallet
                  </span>
                </div>
              </div>
            </div>

            {/* Right Specification & Bulk Tier Selector */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#245740]/15 text-[#245740] font-bold">
                    {product.categoryName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#D94E28]/15 text-[#D94E28] font-bold">
                    {product.badge}
                  </span>
                </div>

                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#121316] mt-2">
                  {product.name}
                </h2>
                <p className="text-sm text-[#121316]/75 mt-2 leading-relaxed">{product.fullDesc}</p>

                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-[#121316]/80">
                      <CheckCircle2 className="w-4 h-4 text-[#245740] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {/* Variant / Shade Selector */}
                {product.variants && product.variants.length > 0 && (
                  <div className="mt-5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#121316]/60 mb-2">
                      Select Shade / Format Variant
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((variant) => {
                        const isSelected = activeVariant === variant;
                        return (
                          <button
                            key={variant}
                            type="button"
                            onClick={() => setSelectedVariant(variant)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#D94E28] text-white border-[#D94E28] shadow-sm'
                                : 'bg-white hover:bg-[#EAE4D7] text-[#121316] border-[#121316]/15'
                            }`}
                          >
                            {variant}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Full Tier Matrix */}
                <div className="mt-5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#121316]/60 mb-2">
                    Contract Volume Tiers ({showGstIncluded ? 'Incl. 18% GST' : 'Excl. 18% GST'})
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {product.tiers.map((tier) => {
                      const active = activeTier.minQty === tier.minQty;
                      return (
                        <button
                          key={tier.minQty}
                          type="button"
                          onClick={() => setCustomQty(tier.minQty)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#121316] text-white border-[#121316]'
                              : 'bg-white hover:bg-[#EAE4D7]/50 text-[#121316] border-[#121316]/12'
                          }`}
                        >
                          <div className="text-[10px] font-mono opacity-75">{tier.label}</div>
                          <div className="font-display font-bold text-base mt-0.5">
                            {formatINR(tier.unitPrice * gstFactor)}
                          </div>
                          <div className="text-[10px] font-mono opacity-60">per unit</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quantity Stepper & Manifest Summary */}
              <div className="bg-white rounded-2xl p-4 border border-[#121316]/12 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-[#121316]/55 mb-1">
                      Custom Bulk Quantity (Step {product.packMultiple})
                    </label>
                    <div className="inline-flex items-center border border-[#121316]/20 rounded-xl overflow-hidden bg-[#F4F1EA]">
                      <button
                        type="button"
                        onClick={() =>
                          setCustomQty(Math.max(product.tiers[0].minQty, effectiveQty - product.packMultiple))
                        }
                        className="px-3 py-2 hover:bg-[#EAE4D7] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={product.tiers[0].minQty}
                        step={product.packMultiple}
                        value={effectiveQty}
                        onChange={(e) => setCustomQty(Math.max(1, Number(e.target.value) || 1))}
                        className="w-24 text-center font-mono text-sm font-bold bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomQty(effectiveQty + product.packMultiple)}
                        className="px-3 py-2 hover:bg-[#EAE4D7] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] font-mono text-[#121316]/60">
                      Applied Rate: {formatINR(activeTier.unitPrice * gstFactor)}/unit
                    </div>
                    <div className="font-display font-extrabold text-2xl text-[#121316]">
                      {formatINR(activeTier.unitPrice * gstFactor * effectiveQty)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#121316]/65 pt-2 border-t border-[#121316]/10">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-[#D94E28]" /> Est. {palletCount} Euro Pallet(s)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#245740]" /> Gross Weight: {totalWeightKg} kg
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#121316]" /> 18% GST Invoice Ready
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    onAddToManifest(product, effectiveQty, activeVariant || undefined);
                    onClose();
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add {formatCompactNumber(effectiveQty)} Units to Bulk Dispatch Manifest
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
