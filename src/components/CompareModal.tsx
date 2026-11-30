import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Scale, X, Plus, Trash2 } from 'lucide-react';
import { Product } from '../types';
import { formatCompactNumber, formatINR } from '../lib/format';

interface CompareModalProps {
  compareProducts: Product[];
  showGstIncluded: boolean;
  onRemoveCompare: (productId: string) => void;
  onClearCompare: () => void;
  onAddToManifest: (product: Product, qty: number, variant?: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  compareProducts,
  showGstIncluded,
  onRemoveCompare,
  onClearCompare,
  onAddToManifest,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const gstFactor = showGstIncluded ? 1.18 : 1;

  if (compareProducts.length === 0) return null;

  return (
    <>
      {/* Floating Bottom Compare Dock */}
      <AnimatePresence>
        {!modalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-3 left-3 right-15 sm:bottom-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-40 bg-[#121316] sm:bg-[#121316]/95 sm:backdrop-blur-xl text-white border border-white/15 rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-2xl flex items-center justify-between sm:justify-start gap-2 sm:gap-3"
          >
            <div className="flex items-center gap-1.5 text-[10.5px] sm:text-xs font-mono text-[#F3B08D] shrink-0">
              <Scale className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>COMPARE ({compareProducts.length}/3)</span>
            </div>

            <div className="hidden xs:flex sm:flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {compareProducts.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-semibold shrink-0"
                >
                  <span className="max-w-[100px] truncate">{p.sku}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveCompare(p.id)}
                    className="hover:text-[#D94E28] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-[11px] sm:text-xs font-semibold shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">Compare</span>
              <span className="hidden sm:inline">Compare Matrix</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121316]/70 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl bg-[#F4F1EA] rounded-2xl border border-[#121316]/20 shadow-2xl overflow-hidden my-8"
            >
              <div className="px-6 py-4 bg-[#121316] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-5 h-5 text-[#D94E28]" />
                  <h3 className="font-display font-bold text-lg">
                    Side-by-Side Packaging Spec Comparator
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearCompare();
                      setModalOpen(false);
                    }}
                    className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 max-h-[82dvh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {compareProducts.map((p) => {
                    const bestTier = p.tiers[p.tiers.length - 1];
                    const trialTier = p.tiers[0];
                    return (
                      <div
                        key={p.id}
                        className="bg-white rounded-2xl border border-[#121316]/12 overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="h-40 relative">
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#121316] text-white text-[10px] font-mono font-bold">
                              {p.sku}
                            </span>
                          </div>
                          <div className="p-4 space-y-3">
                            <h4 className="font-display font-bold text-base text-[#121316] leading-snug">
                              {p.name}
                            </h4>
                            <div className="space-y-2 text-xs font-mono border-t border-[#121316]/10 pt-3">
                              <div className="flex justify-between gap-2">
                                <span className="text-[#121316]/55">Material</span>
                                <span className="font-semibold text-right">{p.specMaterial}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-[#121316]/55">Dimensions</span>
                                <span className="font-semibold text-right">{p.specDimensions}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-[#121316]/55">Strength</span>
                                <span className="font-semibold text-right">{p.specStrength}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-[#121316]/55">Pallet Cap</span>
                                <span className="font-semibold text-right">
                                  {formatCompactNumber(p.palletCapacity)} units
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-[#121316]/55">Trial Rate</span>
                                <span className="font-semibold text-right">
                                  {formatINR(trialTier.unitPrice * gstFactor)} ({trialTier.minQty}+)
                                </span>
                              </div>
                              <div className="flex justify-between gap-2 text-[#D94E28]">
                                <span>Contract Floor</span>
                                <span className="font-bold text-right">
                                  {formatINR(bestTier.unitPrice * gstFactor)} ({formatCompactNumber(bestTier.minQty)}+)
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 pt-0">
                          <button
                            type="button"
                            onClick={() => {
                              onAddToManifest(p, p.tiers[1]?.minQty || p.tiers[0].minQty, p.variants?.[0]);
                              setModalOpen(false);
                            }}
                            className="w-full py-2.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Stage Lot
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
