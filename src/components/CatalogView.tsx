import React, { useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { Product } from '../types';
import { ProductCardClean } from './ProductCardClean';

interface CatalogViewProps {
  products: Product[];
  activeCategory: string;
  activeCategoryLabel: string;
  searchQuery: string;
  wishlistIds: string[];
  onGoHome: () => void;
  onGoBack: () => void;
  onSelectCategory: (catId: string, label: string, search?: string) => void;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const FILTER_TABS = [
  { id: 'all', label: 'All Products' },
  { id: 'boxes', label: 'Plain & Shipping Boxes' },
  { id: 'courier-bags', label: 'Courier Bags' },
  { id: 'zip-bags', label: 'Zip Lock & Clear BOPP' },
  { id: 'bubble-wrap', label: 'Bubble Wrap & Honeycomb' },
  { id: 'tape-film', label: 'Tapes, Stretch & Sacks' },
  { id: 'labels', label: 'A4 Sheets & Labels' },
  { id: 'custom', label: 'Custom & Eco Bags' },
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  activeCategory,
  activeCategoryLabel,
  searchQuery,
  wishlistIds,
  onGoHome,
  onGoBack,
  onSelectCategory,
  onSearchChange,
  onSelectProduct,
  onToggleWishlist,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'low-high' | 'high-low'>('featured');

  const sorted = [...products].sort((a, b) => {
    const pA = a.tiers[0].unitPrice * a.tiers[0].minQty;
    const pB = b.tiers[0].unitPrice * b.tiers[0].minQty;
    if (sortBy === 'low-high') return pA - pB;
    if (sortBy === 'high-low') return pB - pA;
    return 0;
  });

  return (
    <div className="bg-white min-h-[65vh]">
      {/* Breadcrumb */}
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
          <span className="font-semibold text-gray-800 uppercase truncate">{activeCategoryLabel}</span>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-8">
        {/* Heading + Search + Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-200">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold uppercase tracking-wide text-gray-900">
              {activeCategoryLabel}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Showing {sorted.length} product(s) · Taxes included &amp; Free shipping across India
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter within items..."
                className="w-full pl-8 pr-7 py-2 border border-gray-300 text-xs focus:outline-none focus:border-[#2B82C9]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'low-high' | 'high-low')}
              className="px-3 py-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#2B82C9] cursor-pointer"
            >
              <option value="featured">Sort by: Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 mb-4">
          {FILTER_TABS.map((t) => {
            const active = activeCategory === t.id && !searchQuery;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectCategory(t.id, t.label, '')}
                className={`shrink-0 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide border transition-colors cursor-pointer ${
                  active
                    ? 'bg-black border-black text-white'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-black'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {sorted.length === 0 ? (
          <div className="py-16 text-center space-y-3 border border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-600">No items match this filter.</p>
            <button
              type="button"
              onClick={() => onSelectCategory('all', 'ALL PACKAGING PRODUCTS', '')}
              className="px-5 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              VIEW ALL ITEMS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {sorted.map((p) => (
              <ProductCardClean
                key={p.id}
                product={p}
                isWishlisted={wishlistIds.includes(p.id)}
                onSelectProduct={onSelectProduct}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
