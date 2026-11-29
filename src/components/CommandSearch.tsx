import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowUpRight, Plus, Layers } from 'lucide-react';
import { Product } from '../types';
import { formatINR } from '../lib/format';

interface CommandSearchProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, qty: number) => void;
}

const SUGGESTED_CHIPS = ['5-Ply', 'Poly Mailer', 'Bubble', 'Stretch Film', 'Thermal', 'Custom', 'ECT 44'];

export const CommandSearch: React.FC<CommandSearchProps> = ({
  isOpen,
  onClose,
  products,
  onInspectProduct,
  onQuickAdd,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.specMaterial.toLowerCase().includes(q) ||
        p.specDimensions.toLowerCase().includes(q) ||
        p.specStrength.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#121316]/65 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#F4F1EA] border border-[#121316]/20 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#121316]/12 bg-white">
              <Search className="w-5 h-5 text-[#D94E28] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by SKU, dimensions (16x12), GSM, micron, or packaging type..."
                className="w-full bg-transparent text-sm sm:text-base text-[#121316] placeholder-[#121316]/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[#EAE4D7] text-[#121316]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Chips */}
            <div className="px-5 py-2.5 flex items-center gap-2 overflow-x-auto border-b border-[#121316]/10 bg-[#EAE4D7]/50">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#121316]/55 shrink-0">
                Quick Specs:
              </span>
              {SUGGESTED_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(chip)}
                  className="shrink-0 px-2.5 py-1 rounded-md bg-white hover:bg-[#121316] hover:text-white border border-[#121316]/12 text-[11px] font-mono transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="max-h-[420px] overflow-y-auto divide-y divide-[#121316]/10">
              {matches.length === 0 ? (
                <div className="py-12 px-6 text-center">
                  <Layers className="w-8 h-8 mx-auto text-[#121316]/30 mb-2" />
                  <p className="font-semibold text-sm text-[#121316]">No matching specification found</p>
                  <p className="text-xs text-[#121316]/60 mt-1">
                    Try searching for &ldquo;carton&rdquo;, &ldquo;65 micron&rdquo;, &ldquo;bubble&rdquo;, or submit a Custom RFQ.
                  </p>
                </div>
              ) : (
                matches.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-center justify-between gap-4 p-4 hover:bg-white transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onInspectProduct(product);
                        onClose();
                      }}
                      className="flex items-center gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-14 h-14 rounded-lg object-cover border border-[#121316]/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#121316] text-white">
                            {product.sku}
                          </span>
                          <span className="text-[10px] font-mono text-[#245740] font-semibold">
                            {product.specMaterial}
                          </span>
                        </div>
                        <p className="font-display font-bold text-sm text-[#121316] truncate mt-1">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#121316]/65 truncate">
                          {product.specDimensions} · From {formatINR(product.tiers[product.tiers.length - 1].unitPrice)}/unit
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onQuickAdd(product, product.tiers[1]?.minQty || product.tiers[0].minQty);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Lot
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onInspectProduct(product);
                          onClose();
                        }}
                        className="p-2 rounded-lg border border-[#121316]/15 hover:bg-[#EAE4D7] text-[#121316] cursor-pointer"
                        title="Inspect Specs"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
