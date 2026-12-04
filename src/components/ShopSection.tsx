import React, { useState } from 'react';
import { Check, Eye, Heart, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types';

interface ShopSectionProps {
  products: Product[];
  loading: boolean;
  activeCategory: string;
  searchQuery: string;
  onlySaved: boolean;
  savedIds: string[];
  categoryCounts: Record<string, number>;
  onSelectCategory: (catId: string) => void;
  onSearchChange: (q: string) => void;
  onToggleSavedFilter: () => void;
  onToggleSaveProduct: (id: string) => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
  onInspectProduct: (product: Product) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'All Items' },
  { id: 'boxes', label: 'Shipping Boxes' },
  { id: 'courier-bags', label: 'Courier Bags' },
  { id: 'zip-bags', label: 'Zip & Clear Bags' },
  { id: 'bubble-wrap', label: 'Bubble Wrap' },
  { id: 'tape-film', label: 'Tapes & Sacks' },
  { id: 'labels', label: 'Shipping Labels' },
  { id: 'custom', label: 'Custom & Kits' },
];

const ProductCard: React.FC<{
  product: Product;
  isSaved: boolean;
  onToggleSave: () => void;
  onAddToCart: (qty: number, variant?: string) => void;
  onInspect: () => void;
}> = ({ product, isSaved, onToggleSave, onAddToCart, onInspect }) => {
  const [packIdx, setPackIdx] = useState(0);
  const [variant, setVariant] = useState(product.variants?.[0]);
  const [justAdded, setJustAdded] = useState(false);

  const selectedPack = product.tiers[packIdx] || product.tiers[0];
  const baseUnitPrice = product.tiers[0].unitPrice;
  const savingsPct = Math.round(((baseUnitPrice - selectedPack.unitPrice) / baseUnitPrice) * 100);
  const packTotal = Math.round(selectedPack.unitPrice * selectedPack.minQty);

  const handleAdd = () => {
    onAddToCart(selectedPack.minQty, variant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="bg-white rounded-2xl border border-slate-200 hover:border-[#2563EB]/40 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Product Photo */}
      <div className="relative h-48 sm:h-52 bg-slate-50 overflow-hidden group border-b border-slate-100">
        <button
          type="button"
          onClick={onInspect}
          className="block w-full h-full cursor-pointer text-left"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {product.secondaryImageUrl && (
            <img
              src={product.secondaryImageUrl}
              alt={`${product.name} alternate view`}
              loading="lazy"
              decoding="async"
              className="hidden sm:block absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />
          )}
        </button>

        {product.badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white text-[11px] font-semibold">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? 'Remove from saved' : 'Save item'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-xs border transition-colors cursor-pointer ${
            isSaved
              ? 'bg-rose-500 border-rose-500 text-white'
              : 'bg-white/95 border-slate-200 text-slate-600 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {savingsPct > 0 && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-bold">
            Save {savingsPct}%
          </span>
        )}

        <button
          type="button"
          onClick={onInspect}
          aria-label="Quick view details"
          className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 hover:bg-white text-slate-800 border border-slate-200 text-xs font-medium inline-flex items-center gap-1 shadow-xs cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Details</span>
        </button>
      </div>

      {/* Product Body */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-medium">
            <span className="text-[#2563EB] font-semibold">{product.categoryName}</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium max-w-full truncate">
              {product.specDimensions}
            </span>
          </div>

          <button
            type="button"
            onClick={onInspect}
            className="text-left font-bold text-base sm:text-lg text-slate-900 hover:text-[#2563EB] transition-colors leading-snug cursor-pointer block"
          >
            {product.name}
          </button>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
            {product.shortDesc}
          </p>

          {/* Variant Option Chips */}
          {product.variants && product.variants.length > 0 && (
            <div className="pt-1 flex flex-wrap gap-1.5">
              {product.variants.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVariant(v)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    variant === v
                      ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Simple Pack Quantity Selector + Add to Cart */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
              Choose Pack Quantity
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {product.tiers.map((tier, idx) => {
                const active = packIdx === idx;
                return (
                  <button
                    key={tier.label}
                    type="button"
                    onClick={() => setPackIdx(idx)}
                    className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[11px] font-semibold truncate">{tier.label}</div>
                    <div className="text-[11px] text-slate-500">
                      ₹{tier.unitPrice.toFixed(2)} / unit
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <div className="text-[11px] text-slate-500">{selectedPack.label} Total</div>
              <div className="text-xl font-extrabold text-slate-900">
                ₹{packTotal.toLocaleString('en-IN')}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-1.5 shadow-xs transition-all duration-150 active:scale-[0.97] cursor-pointer shrink-0 ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const ShopSection: React.FC<ShopSectionProps> = ({
  products,
  loading,
  activeCategory,
  searchQuery,
  onlySaved,
  savedIds,
  categoryCounts,
  onSelectCategory,
  onSearchChange,
  onToggleSavedFilter,
  onToggleSaveProduct,
  onAddToCart,
  onInspectProduct,
}) => {
  const [sortBy, setSortBy] = useState<'popular' | 'low-high' | 'high-low'>('popular');

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'low-high') return a.tiers[0].unitPrice - b.tiers[0].unitPrice;
    if (sortBy === 'high-low') return b.tiers[0].unitPrice - a.tiers[0].unitPrice;
    return 0;
  });

  return (
    <section id="shop" className="py-10 sm:py-14 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
            Shop Packaging Supplies
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Select a product, pick your pack quantity, and add it directly to your cart.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Find item by name..."
              className="w-full pl-9 pr-7 py-2 rounded-xl bg-white border border-slate-200 focus:border-[#2563EB] text-sm text-slate-900 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleSavedFilter}
            className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              onlySaved
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${onlySaved ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>Saved ({savedIds.length})</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'low-high' | 'high-low')}
            aria-label="Sort products"
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#2563EB] cursor-pointer"
          >
            <option value="popular">Sort: Popular</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 border-b border-slate-200">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id && !onlySaved;
          const count = cat.id === 'all' ? categoryCounts.all || 31 : categoryCounts[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                if (onlySaved) onToggleSavedFilter();
                onSelectCategory(cat.id);
              }}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {cat.label}{' '}
              <span className={active ? 'text-slate-300' : 'text-slate-400'}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-lg text-slate-900">No matching products found</h3>
          <p className="text-sm text-slate-500">
            Try clearing your search or showing all packaging items.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              onSearchChange('');
              if (onlySaved) onToggleSavedFilter();
            }}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
          >
            Show All Items
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={savedIds.includes(product.id)}
              onToggleSave={() => onToggleSaveProduct(product.id)}
              onAddToCart={(qty, variant) => onAddToCart(product, qty, variant)}
              onInspect={() => onInspectProduct(product)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
