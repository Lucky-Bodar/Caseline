import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Facebook,
  Heart,
  Instagram,
  Mail,
  Menu,
  MessageCircle,
  Package,
  Search,
  ShoppingBag,
  Twitter,
  User,
  X,
  Youtube,
} from 'lucide-react';
import { MEGA_MENU_COLUMNS } from '../data/storefrontConfig';

export type ActiveRoute =
  | 'home'
  | 'collection'
  | 'product'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'orders';

interface HeaderNavProps {
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  activeRoute: ActiveRoute;
  activeCategoryLabel: string;
  onSearchSubmit: (q: string) => void;
  onSelectCategory: (catId: string, label: string, search?: string) => void;
  onNavigateRoute: (route: ActiveRoute) => void;
  onOpenCartDrawer: () => void;
  onOpenCustomModal: () => void;
}

const TOP_MENU_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'all', label: 'ALL', hasMega: true },
  { id: 'paper', label: 'PAPER PACKAGING', catId: 'custom', search: 'Kraft' },
  { id: 'boxes', label: 'SELLER BOXES', catId: 'boxes' },
  { id: 'mailers', label: 'PLAIN COURIER BAGS', catId: 'courier-bags' },
  { id: 'custom', label: 'CUSTOM PACKAGING', catId: 'custom' },
  { id: 'tapes', label: 'BOXES & TAPES', catId: 'tape-film' },
  { id: 'labels', label: 'LABELS & SHEETS', catId: 'labels' },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  cartCount,
  wishlistCount,
  searchQuery,
  activeRoute,
  onSearchSubmit,
  onSelectCategory,
  onNavigateRoute,
  onOpenCartDrawer,
  onOpenCustomModal,
}) => {
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState(searchQuery);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const megaTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSearchDraft(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    setAccountOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const openMega = () => {
    if (megaTimerRef.current) window.clearTimeout(megaTimerRef.current);
    setMegaOpen(true);
  };

  const closeMegaDelayed = () => {
    if (megaTimerRef.current) window.clearTimeout(megaTimerRef.current);
    megaTimerRef.current = window.setTimeout(() => setMegaOpen(false), 140);
  };

  const handleMegaClick = (item: { label: string; category: string; search?: string }) => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    if (item.category === '__TRACK__') {
      onNavigateRoute('orders');
      return;
    }
    if (item.category === '__CUSTOM_REQ__') {
      onOpenCustomModal();
      return;
    }
    onSelectCategory(item.category, item.label, item.search);
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchDraft);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 no-print">
      {/* Row 1: Light Gray Announcement Top Bar */}
      <div className="bg-[#E8E8E8] text-[#333333] border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-8 flex items-center justify-between text-[11px] gap-2">
          <a
            href="mailto:care@caseline.in"
            className="hidden md:inline-flex items-center gap-1.5 hover:text-black transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-gray-600" />
            <span>care@caseline.in</span>
          </a>

          <div className="mx-auto md:mx-0 font-medium tracking-wider uppercase text-[10px] sm:text-[11px] truncate">
            FREE SHIPPING ON ALL ORDERS
          </div>

          <div className="hidden md:flex items-center gap-3 text-gray-700">
            <a href="#footer" aria-label="Facebook" className="hover:text-black">
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a href="#footer" aria-label="Twitter" className="hover:text-black">
              <Twitter className="w-3.5 h-3.5" />
            </a>
            <a href="#footer" aria-label="Instagram" className="hover:text-black">
              <Instagram className="w-3.5 h-3.5" />
            </a>
            <a href="#footer" aria-label="YouTube" className="hover:text-black">
              <Youtube className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onNavigateRoute('orders')}
              aria-label="Order Support"
              className="hover:text-black cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Brand & Utility Actions */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6">
        <div className="h-14 sm:h-20 flex items-center justify-between gap-2 lg:grid lg:grid-cols-12">
          {/* Left Tagline (Desktop) / Menu Toggle + Brand (Mobile) */}
          <div className="flex items-center gap-2 lg:col-span-4 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden p-1.5 -ml-1 text-gray-700 hover:text-black cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => onNavigateRoute('home')}
              className="lg:hidden inline-flex items-center gap-1.5 text-left cursor-pointer min-w-0"
            >
              <Package className="w-5 h-5 text-[#2B82C9] shrink-0" />
              <div className="leading-none truncate">
                <div className="text-[15px] sm:text-[18px] font-bold tracking-tight text-[#333333]">
                  Caseline
                </div>
                <div className="text-[10px] font-semibold text-[#2B82C9]">Packaging</div>
              </div>
            </button>
            <p className="hidden lg:block text-xs text-gray-700">
              Delivering <strong className="font-semibold text-black">Ecommerce Packaging</strong> To Your Doorstep !
            </p>
          </div>

          {/* Centered Brand Logo on Desktop (Matching Screenshot Proportion) */}
          <div className="hidden lg:flex lg:col-span-4 justify-center">
            <button
              type="button"
              onClick={() => onNavigateRoute('home')}
              className="text-center cursor-pointer group"
            >
              <div className="inline-flex items-center gap-2">
                <Package className="w-6 h-6 text-[#2B82C9] shrink-0" />
                <div className="text-left leading-none">
                  <div className="text-[22px] font-bold tracking-tight text-[#333333]">
                    Caseline<sup className="text-[9px] text-gray-400 font-normal ml-0.5">®</sup>
                  </div>
                  <div className="text-[13px] font-semibold text-[#2B82C9] -mt-0.5 text-center">
                    Packaging
                  </div>
                </div>
              </div>
              <div className="text-[9px] tracking-wider text-gray-500 mt-0.5">
                Safety Is Priority
              </div>
            </button>
          </div>

          {/* Right Action Icons (Search, Account, Wishlist, Cart) */}
          <div className="lg:col-span-4 flex items-center justify-end gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search store"
              className="p-1 text-gray-700 hover:text-black transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
            </button>

            {/* User Account Dropdown (Screenshot #9 match) */}
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label="Account and Orders"
                className="p-1 text-gray-700 hover:text-black transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-gray-200 shadow-xl p-4 z-50 animate-modal-pop text-left">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onNavigateRoute('orders');
                    }}
                    className="w-full py-2.5 bg-[#0F1012] hover:bg-[#2B82C9] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    MY ORDERS / TRACKING
                  </button>
                  <div className="text-[11px] text-center text-gray-600 mt-2.5">
                    NEW CUSTOMER?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onNavigateRoute('collection');
                      }}
                      className="underline text-gray-900 font-medium cursor-pointer"
                    >
                      START SHOPPING
                    </button>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                      LANGUAGE
                    </div>
                    <span className="inline-block px-2.5 py-1 border border-rose-300 text-rose-500 text-[10px] font-semibold uppercase">
                      ENGLISH
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist Button (Opens Screenshot #1 wishlist view) */}
            <button
              type="button"
              onClick={() => onNavigateRoute('wishlist')}
              aria-label="Wishlist"
              className="relative p-1 text-gray-700 hover:text-black transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75] ${
                  activeRoute === 'wishlist' ? 'text-rose-500 fill-rose-500' : ''
                }`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Bag Button (Opens Slide-Over Cart) */}
            <button
              type="button"
              onClick={() => {
                setMegaOpen(false);
                onOpenCartDrawer();
              }}
              aria-label="Open Cart"
              className="relative p-1 pr-1.5 sm:pr-1 text-gray-800 hover:text-black transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
              <span className="absolute -top-1 -right-0.5 sm:-right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Centered Navigation Bar */}
        <div
          className="hidden lg:block relative"
          onMouseLeave={closeMegaDelayed}
        >
          <nav className="flex items-center justify-center gap-6 pb-3 text-[11px] font-semibold tracking-wider text-gray-800">
            {TOP_MENU_ITEMS.map((item) => {
              const isHome = item.id === 'home' && activeRoute === 'home';
              if (item.hasMega) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={openMega}
                    onClick={() => {
                      setMegaOpen((v) => !v);
                    }}
                    className={`inline-flex items-center gap-0.5 py-1 hover:text-[#2B82C9] transition-colors cursor-pointer whitespace-nowrap ${
                      megaOpen ? 'text-[#2B82C9]' : ''
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setMegaOpen(false)}
                  onClick={() => {
                    if (item.id === 'home') {
                      onNavigateRoute('home');
                    } else if (item.catId) {
                      onSelectCategory(item.catId, item.label, item.search);
                    }
                  }}
                  className={`py-1 hover:text-[#2B82C9] transition-colors cursor-pointer whitespace-nowrap ${
                    isHome ? 'text-[#2B82C9]' : ''
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Screenshot #7 Full-Width White Mega Menu Dropdown */}
          {megaOpen && (
            <div
              onMouseEnter={openMega}
              onMouseLeave={closeMegaDelayed}
              className="absolute left-0 right-0 top-full bg-white border border-gray-200 shadow-2xl p-7 z-50 animate-mega-drop"
            >
              <div className="grid grid-cols-4 gap-8 text-left">
                {MEGA_MENU_COLUMNS.map((colGroups, cIdx) => (
                  <div key={cIdx} className="space-y-6">
                    {colGroups.map((group) => (
                      <div key={group.title} className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-gray-900">
                          {group.title}
                        </div>
                        <ul className="space-y-1">
                          {group.items.map((link) => (
                            <li key={link.label}>
                              <button
                                type="button"
                                onClick={() => handleMegaClick(link)}
                                className="text-xs text-gray-600 hover:text-[#2B82C9] text-left transition-colors cursor-pointer"
                              >
                                {link.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Search Bar Row */}
      {searchOpen && (
        <div className="border-t border-gray-200 bg-gray-50 px-3 sm:px-6 py-3 animate-mega-drop">
          <form onSubmit={handleSearchForm} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              autoFocus
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search courier bags, shipping boxes, bubble wrap, labels..."
              className="flex-1 min-w-0 px-3.5 py-2 bg-white border border-gray-300 text-xs sm:text-sm focus:outline-none focus:border-[#2B82C9]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-black hover:bg-[#2B82C9] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0 transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="px-2.5 text-gray-500 hover:text-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Compact Horizontal Category Strip with Clean Right Edge Fade */}
      <div className="lg:hidden relative border-t border-gray-100 bg-white">
        <div className="px-3 pr-8 py-2 flex items-center gap-3.5 overflow-x-auto no-scrollbar text-[11px] font-semibold uppercase tracking-wide text-gray-700">
          {TOP_MENU_ITEMS.filter((i) => !i.hasMega).map((item) => {
            const isHome = item.id === 'home' && activeRoute === 'home';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'home') onNavigateRoute('home');
                  else if (item.catId) onSelectCategory(item.catId, item.label, item.search);
                }}
                className={`shrink-0 hover:text-[#2B82C9] cursor-pointer whitespace-nowrap ${
                  isHome ? 'text-[#2B82C9]' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-7 bg-gradient-to-l from-white via-white/85 to-transparent" />
      </div>

      {/* Mobile Full Categories Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white max-h-[75vh] overflow-y-auto px-4 py-4 space-y-5 shadow-lg animate-mega-drop">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-900">
              All Packaging Categories
            </span>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectCategory('all', 'All Packaging Supplies');
              }}
              className="text-xs font-semibold text-[#2B82C9]"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MEGA_MENU_COLUMNS.flat().map((group) => (
              <div key={group.title} className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase text-gray-900">{group.title}</div>
                <div className="space-y-1">
                  {group.items.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleMegaClick(link)}
                      className="block text-xs text-gray-600 hover:text-[#2B82C9] text-left cursor-pointer"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
