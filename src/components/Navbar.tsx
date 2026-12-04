import React, { useState } from 'react';
import { Heart, Package, Search, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  savedCount: number;
  searchQuery: string;
  onlySaved: boolean;
  onSearchChange: (q: string) => void;
  onToggleSaved: () => void;
  onOpenCart: () => void;
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'shop', label: 'Shop' },
  { id: 'orders', label: 'My Orders' },
  { id: 'custom-help', label: 'Custom' },
  { id: 'contact-box', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  savedCount,
  searchQuery,
  onlySaved,
  onSearchChange,
  onToggleSaved,
  onOpenCart,
  onNavigate,
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 sm:backdrop-blur-md border-b border-slate-200 shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main Header Row */}
        <div className="h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4 min-w-0">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onNavigate('top')}
            className="flex items-center gap-2 sm:gap-2.5 text-left shrink-0 cursor-pointer group"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#2563EB] group-hover:bg-[#1D4ED8] transition-colors flex items-center justify-center shadow-xs">
              <Package className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 block leading-none">
                CASELINE
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 mt-0.5">
                Packaging &amp; Shipping Store
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Desktop Search Box */}
          <div className="hidden md:flex flex-1 max-w-sm relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (e.target.value.trim()) onNavigate('shop');
              }}
              placeholder="Search boxes, bags, tape, labels..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-100 border border-transparent focus:border-[#2563EB] focus:bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Search products"
              className="md:hidden w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center cursor-pointer"
            >
              {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleSaved();
                onNavigate('shop');
              }}
              aria-label="Saved items"
              className={`h-8 sm:h-9 px-2 sm:px-3 rounded-lg sm:rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer ${
                onlySaved
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${onlySaved ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{savedCount}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open Cart"
              className="h-8 sm:h-10 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1 sm:gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Cart</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] sm:text-[11px] font-bold leading-none">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Input */}
        {mobileSearchOpen && (
          <div className="md:hidden pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (e.target.value.trim()) onNavigate('shop');
                }}
                placeholder="Search boxes, courier bags, tape..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-100 border border-slate-200 focus:border-[#2563EB] focus:bg-white text-sm text-slate-900 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Quick Links Bar */}
        <div className="lg:hidden grid grid-cols-4 gap-1 pb-2.5">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="px-1.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 text-center truncate cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
