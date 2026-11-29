import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Plus, ArrowUpDown, Check, Layers, Package, Heart, Scale, Receipt, Clock } from 'lucide-react';
import { Product } from '../types';
import { formatCompactNumber, formatINR, getActiveTier, getMaxSavingsPercent } from '../lib/format';

interface BulkCatalogProps {
  products: Product[];
  allProducts: Product[];
  activeCategory: string;
  searchQuery: string;
  savedIds: string[];
  compareIds: string[];
  recentIds: string[];
  showSavedOnly: boolean;
  showGstIncluded: boolean;
  onToggleSavedOnly: () => void;
  onToggleGst: () => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onClearFilters: () => void;
  onInspectProduct: (product: Product) => void;
  onAddToManifest: (product: Product, qty: number, variant?: string) => void;
}

export const BulkCatalog: React.FC<BulkCatalogProps> = ({
  products,
  allProducts,
  activeCategory,
  searchQuery,
  savedIds,
  compareIds,
  recentIds,
  showSavedOnly,
  showGstIncluded,
  onToggleSavedOnly,
  onToggleGst,
  onToggleSave,
  onToggleCompare,
  onClearFilters,
  onInspectProduct,
  onAddToManifest,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'pallet_cap'>('featured');
  const [selectedQtyMap, setSelectedQtyMap] = useState<Record<string, number>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const gstFactor = showGstIncluded ? 1.18 : 1;

  const displayedProducts = useMemo(() => {
    let list = showSavedOnly ? products.filter((p) => savedIds.includes(p.id)) : [...products];
    if (sortBy === 'price_asc') {
      list.sort(
        (a, b) => a.tiers[a.tiers.length - 1].unitPrice - b.tiers[b.tiers.length - 1].unitPrice
      );
    } else if (sortBy === 'pallet_cap') {
      list.sort((a, b) => b.palletCapacity - a.palletCapacity);
    }
    return list;
  }, [products, sortBy, showSavedOnly, savedIds]);

  const recentProducts = useMemo(() => {
    return recentIds
      .map((id) => allProducts.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [recentIds, allProducts]);

  const handleAdd = (product: Product, qty: number) => {
    onAddToManifest(product, qty, product.variants?.[0]);
    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <section id="catalog" className="scroll-mt-28 py-14 lg:py-20 bg-[#F4F1EA]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header Bar + User Preferences */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#121316]/15">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
              Factory-Floor Procurement Index
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#121316] mt-1">
              Bulk Tiered Packaging Catalog
            </h2>
            <p className="text-sm text-[#121316]/70 mt-1.5 max-w-2xl">
              Hover any SKU to inspect secondary packaging views, bookmark favorites for quick monthly reorders, or compare technical load ratings side-by-side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Saved Favorites Filter Toggle */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={onToggleSavedOnly}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showSavedOnly
                  ? 'bg-[#D94E28] text-white border-[#D94E28] shadow-sm'
                  : 'bg-white text-[#121316] border-[#121316]/15 hover:border-[#D94E28]/40'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : 'text-[#D94E28]'}`} />
              <span>Saved Favorites ({savedIds.length})</span>
            </motion.button>

            {/* GST Price Mode Toggle */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={onToggleGst}
              className={`px-3.5 py-2 rounded-xl border text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showGstIncluded
                  ? 'bg-[#245740] text-white border-[#245740]'
                  : 'bg-white text-[#121316] border-[#121316]/15'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{showGstIncluded ? 'Incl. 18% GST' : 'Ex-Works Rate'}</span>
            </motion.button>

            {(activeCategory !== 'all' || searchQuery || showSavedOnly) && (
              <button
                type="button"
                onClick={onClearFilters}
                className="px-3.5 py-2 rounded-xl border border-[#D94E28]/35 bg-[#D94E28]/10 text-[#D94E28] text-xs font-mono font-semibold hover:bg-[#D94E28] hover:text-white transition-colors cursor-pointer"
              >
                Reset Filter ({displayedProducts.length})
              </button>
            )}

            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#121316]/15 min-w-0 max-w-full">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#121316]/55 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-xs font-semibold text-[#121316] focus:outline-none cursor-pointer min-w-0 max-w-full truncate"
              >
                <option value="featured">Sort: Recommended Dispatch</option>
                <option value="price_asc">Sort: Lowest Contract Unit Price</option>
                <option value="pallet_cap">Sort: Highest Pallet Capacity</option>
              </select>
            </div>
          </div>
        </div>

        {/* Recently Viewed Quick Strip */}
        <AnimatePresence>
          {recentProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-5 overflow-hidden"
            >
              <div className="bg-white/80 backdrop-blur rounded-xl border border-[#121316]/10 px-4 py-2.5 flex items-center gap-3 overflow-x-auto no-scrollbar">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#121316]/60 inline-flex items-center gap-1 shrink-0">
                  <Clock className="w-3 h-3 text-[#D94E28]" /> Recently Inspected:
                </span>
                {recentProducts.map((rp) => (
                  <button
                    key={rp.id}
                    type="button"
                    onClick={() => onInspectProduct(rp)}
                    className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F4F1EA] hover:bg-[#121316] hover:text-white border border-[#121316]/10 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <img src={rp.imageUrl} alt={rp.name} className="w-5 h-5 rounded object-cover" />
                    <span className="max-w-[140px] truncate">{rp.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid */}
        {displayedProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="my-12 p-12 rounded-2xl border border-dashed border-[#121316]/25 bg-white/70 text-center"
          >
            <Package className="w-10 h-10 mx-auto text-[#121316]/35 mb-3" />
            <h3 className="font-display font-bold text-xl text-[#121316]">
              {showSavedOnly ? 'No Saved Favorites Yet' : 'No packaging SKUs match this filter'}
            </h3>
            <p className="text-sm text-[#121316]/65 mt-1 mb-5">
              {showSavedOnly
                ? 'Tap the heart icon on any box, courier bag, or tape SKU to save it here for instant monthly reordering.'
                : 'Need custom dimensions or specialized barrier materials? Reset filters or launch a Custom RFQ.'}
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="px-5 py-2.5 rounded-xl bg-[#121316] text-white text-xs font-semibold cursor-pointer"
            >
              Show All {allProducts.length} SKUs
            </button>
          </motion.div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
            <AnimatePresence mode="popLayout">
              {displayedProducts.map((product, index) => {
                const defaultQty = product.tiers[1]?.minQty || product.tiers[0].minQty;
                const activeQty = selectedQtyMap[product.id] ?? defaultQty;
                const activeTier = getActiveTier(product, activeQty);
                const savingsPct = getMaxSavingsPercent(product);
                const isAdded = recentlyAddedId === product.id;
                const isSaved = savedIds.includes(product.id);
                const isCompared = compareIds.includes(product.id);

                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -6 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(index * 0.03, 0.2),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group min-w-0 bg-white rounded-2xl border border-[#121316]/12 hover:border-[#D94E28]/55 shadow-sm hover:shadow-2xl hover:shadow-[#121316]/10 transition-all duration-300 flex flex-col overflow-hidden"
                  >
                    {/* Visual Header with Smooth Dual-Image Crossfade on Hover */}
                    <div
                      onClick={() => onInspectProduct(product)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE4D7] cursor-pointer"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-106 group-hover:opacity-0"
                      />
                      <img
                        src={product.secondaryImageUrl}
                        alt={`${product.name} secondary angle`}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 transition-all duration-700 group-hover:opacity-100 group-hover:scale-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/75 via-transparent to-[#121316]/30" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#121316]/85 backdrop-blur text-[9px] sm:text-[10px] font-mono font-bold text-white tracking-wider shrink-0">
                          {product.sku}
                        </span>
                        <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#D94E28] text-[9px] sm:text-[10px] font-mono font-bold text-white shadow-sm truncate max-w-[58%]">
                          {product.badge} · SAVE {savingsPct}%
                        </span>
                      </div>

                      {/* Bottom Spec Strip & Floating Corner Action Pills */}
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
                        <span className="text-[11px] font-mono bg-black/55 backdrop-blur px-2.5 py-1 rounded truncate">
                          {product.specDimensions}
                        </span>
                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.12 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => onToggleSave(product.id)}
                            title={isSaved ? 'Remove from Saved Favorites' : 'Save to Favorites'}
                            className={`w-8 h-8 rounded-full backdrop-blur flex items-center justify-center transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-[#D94E28] text-white'
                                : 'bg-white/90 text-[#121316] hover:bg-white'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.12 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => onToggleCompare(product.id)}
                            title={isCompared ? 'Remove from Spec Compare' : 'Compare Specs'}
                            className={`w-8 h-8 rounded-full backdrop-blur flex items-center justify-center transition-colors cursor-pointer ${
                              isCompared
                                ? 'bg-[#245740] text-white'
                                : 'bg-white/90 text-[#121316] hover:bg-white'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.12 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => onInspectProduct(product)}
                            title="Open Full Spec Sheet"
                            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#121316] flex items-center justify-center cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#245740] font-semibold">
                          <span>{product.categoryName.toUpperCase()}</span>
                          <span>DISPATCH: {product.leadTimeDays}D</span>
                        </div>
                        <h3
                          onClick={() => onInspectProduct(product)}
                          className="font-display font-bold text-lg text-[#121316] mt-1.5 leading-snug group-hover:text-[#D94E28] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#121316]/68 mt-1.5 line-clamp-2 leading-relaxed">
                          {product.shortDesc}
                        </p>

                        {/* Material & Strength Pill */}
                        <div className="mt-3 p-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/8 space-y-1 text-[11px] font-mono">
                          <div className="flex justify-between gap-2">
                            <span className="text-[#121316]/55">GRADE:</span>
                            <span className="text-[#121316] font-semibold truncate">{product.specMaterial}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-[#121316]/55">RATING:</span>
                            <span className="text-[#121316] font-semibold truncate">{product.specStrength}</span>
                          </div>
                          {product.variants && product.variants.length > 0 && (
                            <div className="flex justify-between gap-2 pt-1 border-t border-[#121316]/8">
                              <span className="text-[#121316]/55">OPTIONS:</span>
                              <span className="text-[#D94E28] font-semibold truncate">
                                {product.variants.slice(0, 2).join(' · ')}
                                {product.variants.length > 2 ? ` +${product.variants.length - 2}` : ''}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Interactive Volume Tier Selector with Sliding Highlight */}
                      <div className="mt-4 pt-4 border-t border-[#121316]/10">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#121316]/55">
                            Select Bulk Lot Tier:
                          </span>
                          <span className="text-[10px] font-mono text-[#121316]/65 inline-flex items-center gap-1">
                            <Layers className="w-3 h-3 text-[#D94E28]" />
                            {formatCompactNumber(product.palletCapacity)}/pallet
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-1 sm:gap-1.5 min-w-0">
                          {product.tiers.map((tier) => {
                            const selected = activeTier.minQty === tier.minQty;
                            const unitVal = tier.unitPrice * gstFactor;
                            return (
                              <button
                                key={tier.minQty}
                                type="button"
                                onClick={() =>
                                  setSelectedQtyMap((prev) => ({ ...prev, [product.id]: tier.minQty }))
                                }
                                className={`relative min-w-0 px-1 py-1.5 sm:px-1.5 sm:py-2 rounded-lg border text-center transition-colors cursor-pointer overflow-hidden ${
                                  selected
                                    ? 'text-white border-[#121316]'
                                    : 'bg-[#F4F1EA]/70 hover:bg-[#EAE4D7] text-[#121316] border-[#121316]/10'
                                }`}
                              >
                                {selected && (
                                  <motion.span
                                    layoutId={`tier-pill-${product.id}`}
                                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                    className="absolute inset-0 bg-[#121316]"
                                  />
                                )}
                                <div className="relative z-10 text-[9px] sm:text-[10px] font-mono font-bold truncate">
                                  {formatCompactNumber(tier.minQty)}
                                </div>
                                <div
                                  className={`relative z-10 text-[9px] sm:text-[10px] font-mono truncate ${
                                    selected ? 'text-[#F3B08D]' : 'text-[#121316]/60'
                                  }`}
                                >
                                  {formatINR(unitVal)}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Live Pricing + Add Action */}
                        <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 min-w-0">
                          <div className="min-w-0">
                            <div className="text-[10px] font-mono text-[#121316]/55 uppercase truncate">
                              {showGstIncluded ? 'Incl. 18% GST' : 'Ex-Works'} ({formatCompactNumber(activeQty)} units)
                            </div>
                            <motion.div
                              key={`${product.id}-${activeQty}-${showGstIncluded}`}
                              initial={{ opacity: 0.4, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="font-display font-extrabold text-lg sm:text-xl text-[#121316]"
                            >
                              {formatINR(activeTier.unitPrice * gstFactor * activeQty)}
                            </motion.div>
                          </div>

                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAdd(product, activeQty)}
                            className={`shrink-0 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer ${
                              isAdded
                                ? 'bg-[#245740] text-white'
                                : 'bg-[#D94E28] hover:bg-[#B63D1C] text-white'
                            }`}
                          >
                            <AnimatePresence mode="wait">
                              {isAdded ? (
                                <motion.span
                                  key="staged"
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="inline-flex items-center gap-1"
                                >
                                  <Check className="w-4 h-4" /> Staged
                                </motion.span>
                              ) : (
                                <motion.span
                                  key="stage"
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="inline-flex items-center gap-1"
                                >
                                  <Plus className="w-4 h-4" /> Stage Lot
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
};
