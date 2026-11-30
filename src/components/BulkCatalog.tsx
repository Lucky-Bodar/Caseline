import React, { useMemo, useState } from 'react';
import { Eye, Plus, ArrowUpDown, Check, Layers, Package, Heart, Scale, Receipt, Clock, Search, X } from 'lucide-react';
import { Product } from '../types';
import { formatCompactNumber, formatINR, getActiveTier, getMaxSavingsPercent } from '../lib/format';

interface BulkCatalogProps {
  products: Product[];
  allProducts: Product[];
  activeCategory: string;
  searchQuery: string;
  categoryCounts: Record<string, number>;
  savedIds: string[];
  compareIds: string[];
  recentIds: string[];
  showSavedOnly: boolean;
  showGstIncluded: boolean;
  onSelectCategory: (catId: string) => void;
  onSearchChange: (q: string) => void;
  onToggleSavedOnly: () => void;
  onToggleGst: () => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onClearFilters: () => void;
  onInspectProduct: (product: Product) => void;
  onAddToManifest: (product: Product, qty: number, variant?: string) => void;
}

const QUICK_TABS = [
  { id: 'all', label: 'All SKUs' },
  { id: 'cartons', label: 'Boxes & Cartons' },
  { id: 'mailers', label: 'Courier & Colour Bags' },
  { id: 'pouches', label: 'Zip & BOPP Pouches' },
  { id: 'cushion', label: 'Bubble & Void Fill' },
  { id: 'securing', label: 'Tape, Film & Sacks' },
  { id: 'labels', label: 'A4 & Labels' },
  { id: 'custom', label: 'Custom & Kits' },
];

export const BulkCatalog: React.FC<BulkCatalogProps> = ({
  products,
  allProducts,
  activeCategory,
  searchQuery,
  categoryCounts,
  savedIds,
  compareIds,
  recentIds,
  showSavedOnly,
  showGstIncluded,
  onSelectCategory,
  onSearchChange,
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
    <section id="catalog" className="scroll-mt-28 py-10 sm:py-14 lg:py-20 bg-[#F4F1EA]">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-10">
        {/* Header Bar + User Preferences */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#121316]/15">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
              Factory-Floor Procurement Index
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#121316] mt-1">
              Bulk Tiered Packaging Catalog
            </h2>
            <p className="text-xs sm:text-sm text-[#121316]/70 mt-1.5 max-w-2xl">
              Tap any SKU to view full datasheet specs, select bulk volume tiers, bookmark monthly favorites, or stage directly into your dispatch manifest.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Saved Favorites Filter Toggle */}
            <button
              type="button"
              onClick={onToggleSavedOnly}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                showSavedOnly
                  ? 'bg-[#D94E28] text-white border-[#D94E28] shadow-sm'
                  : 'bg-white text-[#121316] border-[#121316]/15 hover:border-[#D94E28]/40'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : 'text-[#D94E28]'}`} />
              <span>Saved ({savedIds.length})</span>
            </button>

            {/* GST Price Mode Toggle */}
            <button
              type="button"
              onClick={onToggleGst}
              className={`px-3 py-2 rounded-xl border text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                showGstIncluded
                  ? 'bg-[#245740] text-white border-[#245740]'
                  : 'bg-white text-[#121316] border-[#121316]/15'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{showGstIncluded ? 'Incl. 18% GST' : 'Ex-Works Rate'}</span>
            </button>

            {(activeCategory !== 'all' || searchQuery || showSavedOnly) && (
              <button
                type="button"
                onClick={onClearFilters}
                className="px-3 py-2 rounded-xl border border-[#D94E28]/35 bg-[#D94E28]/10 text-[#D94E28] text-xs font-mono font-semibold hover:bg-[#D94E28] hover:text-white transition-colors cursor-pointer"
              >
                Reset ({displayedProducts.length})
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

        {/* Clean Inline Catalog Search & Quick Category Bar */}
        <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {QUICK_TABS.map((tab) => {
              const active = activeCategory === tab.id && !showSavedOnly;
              const cnt = tab.id === 'all' ? categoryCounts.all || allProducts.length : categoryCounts[tab.id] || 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectCategory(tab.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#121316] text-white border-[#121316]'
                      : 'bg-white text-[#121316]/80 border-[#121316]/12 hover:border-[#D94E28]/45'
                  }`}
                >
                  {tab.label} <span className="font-mono text-[10px] opacity-70">({cnt})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0 min-w-0">
            <Search className="w-3.5 h-3.5 text-[#D94E28] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter cartons, courier bags, tape..."
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-white border border-[#121316]/15 text-xs text-[#121316] placeholder-[#121316]/45 focus:outline-none focus:border-[#D94E28]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#121316]/45 hover:text-[#121316] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Recently Viewed Quick Strip */}
        {recentProducts.length > 0 && (
          <div className="mt-4">
            <div className="bg-white/90 rounded-xl border border-[#121316]/10 px-3 sm:px-4 py-2 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#121316]/60 inline-flex items-center gap-1 shrink-0">
                <Clock className="w-3 h-3 text-[#D94E28]" /> Recent:
              </span>
              {recentProducts.map((rp) => (
                <button
                  key={rp.id}
                  type="button"
                  onClick={() => onInspectProduct(rp)}
                  className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F4F1EA] hover:bg-[#121316] hover:text-white border border-[#121316]/10 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <img src={rp.imageUrl} alt={rp.name} loading="lazy" decoding="async" className="w-5 h-5 rounded object-cover" />
                  <span className="max-w-[130px] truncate">{rp.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grid */}
        {displayedProducts.length === 0 ? (
          <div className="my-10 p-8 sm:p-12 rounded-2xl border border-dashed border-[#121316]/25 bg-white/75 text-center">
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
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-8">
            {displayedProducts.map((product) => {
              const defaultQty = product.tiers[1]?.minQty || product.tiers[0].minQty;
              const activeQty = selectedQtyMap[product.id] ?? defaultQty;
              const activeTier = getActiveTier(product, activeQty);
              const savingsPct = getMaxSavingsPercent(product);
              const isAdded = recentlyAddedId === product.id;
              const isSaved = savedIds.includes(product.id);
              const isCompared = compareIds.includes(product.id);

              return (
                <article
                  key={product.id}
                  className="group min-w-0 bg-white rounded-2xl border border-[#121316]/12 hover:border-[#D94E28]/55 shadow-sm sm:hover:shadow-xl sm:hover:-translate-y-1 transition-all duration-200 flex flex-col overflow-hidden"
                >
                  {/* Visual Header */}
                  <div
                    onClick={() => onInspectProduct(product)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE4D7] cursor-pointer"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-500 sm:group-hover:scale-105 sm:group-hover:opacity-0"
                    />
                    <img
                      src={product.secondaryImageUrl}
                      alt={`${product.name} secondary angle`}
                      loading="lazy"
                      decoding="async"
                      className="hidden sm:block absolute inset-0 w-full h-full object-cover opacity-0 scale-105 transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/70 via-transparent to-[#121316]/25 pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#121316]/90 text-[9px] sm:text-[10px] font-mono font-bold text-white tracking-wider shrink-0">
                        {product.sku}
                      </span>
                      <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#D94E28] text-[9px] sm:text-[10px] font-mono font-bold text-white shadow-sm truncate max-w-[58%]">
                        {product.badge} · SAVE {savingsPct}%
                      </span>
                    </div>

                    {/* Bottom Spec Strip & Floating Corner Action Pills */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-white">
                      <span className="text-[10.5px] sm:text-[11px] font-mono bg-black/75 px-2 py-1 rounded truncate">
                        {product.specDimensions}
                      </span>
                      <div
                        className="flex items-center gap-1.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleSave(product.id)}
                          title={isSaved ? 'Remove from Saved Favorites' : 'Save to Favorites'}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer active:scale-90 ${
                            isSaved
                              ? 'bg-[#D94E28] text-white'
                              : 'bg-white/95 text-[#121316] hover:bg-white'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleCompare(product.id)}
                          title={isCompared ? 'Remove from Spec Compare' : 'Compare Specs'}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer active:scale-90 ${
                            isCompared
                              ? 'bg-[#245740] text-white'
                              : 'bg-white/95 text-[#121316] hover:bg-white'
                          }`}
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          title="Open Full Spec Sheet"
                          className="w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#121316] flex items-center justify-center cursor-pointer active:scale-90"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-mono text-[#245740] font-semibold">
                        <span className="truncate">{product.categoryName.toUpperCase()}</span>
                        <span className="shrink-0">DISPATCH: {product.leadTimeDays}D</span>
                      </div>
                      <h3
                        onClick={() => onInspectProduct(product)}
                        className="font-display font-bold text-base sm:text-lg text-[#121316] mt-1.5 leading-snug group-hover:text-[#D94E28] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#121316]/68 mt-1.5 line-clamp-2 leading-relaxed">
                        {product.shortDesc}
                      </p>

                      {/* Material & Strength Pill */}
                      <div className="mt-3 p-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/8 space-y-1 text-[11px] font-mono">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#121316]/55 shrink-0">GRADE:</span>
                          <span className="text-[#121316] font-semibold truncate">{product.specMaterial}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#121316]/55 shrink-0">RATING:</span>
                          <span className="text-[#121316] font-semibold truncate">{product.specStrength}</span>
                        </div>
                        {product.variants && product.variants.length > 0 && (
                          <div className="flex justify-between gap-2 pt-1 border-t border-[#121316]/8">
                            <span className="text-[#121316]/55 shrink-0">OPTIONS:</span>
                            <span className="text-[#D94E28] font-semibold truncate">
                              {product.variants.slice(0, 2).join(' · ')}
                              {product.variants.length > 2 ? ` +${product.variants.length - 2}` : ''}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive Volume Tier Selector */}
                    <div className="mt-3.5 sm:mt-4 pt-3.5 sm:pt-4 border-t border-[#121316]/10">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#121316]/55">
                          Select Bulk Lot Tier:
                        </span>
                        <span className="text-[10px] font-mono text-[#121316]/65 inline-flex items-center gap-1 shrink-0">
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
                                  ? 'bg-[#121316] text-white border-[#121316]'
                                  : 'bg-[#F4F1EA]/70 hover:bg-[#EAE4D7] text-[#121316] border-[#121316]/10'
                              }`}
                            >
                              <div className="text-[9px] sm:text-[10px] font-mono font-bold truncate">
                                {formatCompactNumber(tier.minQty)}
                              </div>
                              <div
                                className={`text-[9px] sm:text-[10px] font-mono truncate ${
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
                      <div className="mt-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 min-w-0">
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono text-[#121316]/55 uppercase truncate">
                            {showGstIncluded ? 'Incl. 18% GST' : 'Ex-Works'} ({formatCompactNumber(activeQty)} units)
                          </div>
                          <div className="font-display font-extrabold text-lg sm:text-xl text-[#121316]">
                            {formatINR(activeTier.unitPrice * gstFactor * activeQty)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(product, activeQty)}
                          className={`shrink-0 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer active:scale-95 ${
                            isAdded
                              ? 'bg-[#245740] text-white'
                              : 'bg-[#D94E28] hover:bg-[#B63D1C] text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-4 h-4" /> Staged
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" /> Stage Lot
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
