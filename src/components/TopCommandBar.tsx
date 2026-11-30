import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Search, PackageCheck, Building2, Command, Layers, Heart, Receipt, ClipboardList } from 'lucide-react';
import { formatINR, formatCompactNumber } from '../lib/format';

interface TopCommandBarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
  onOpenSearch: () => void;
  onOpenManifest: () => void;
  onOpenAccount: () => void;
  manifestUnits: number;
  manifestSubtotal: number;
  companyName?: string;
  savedCount: number;
  ordersCount: number;
  showGstIncluded: boolean;
  onToggleGst: () => void;
  onJumpToSaved: () => void;
}

const NAV_ITEMS = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'planner', label: 'Load Planner' },
  { id: 'about', label: 'About Us' },
  { id: 'network', label: 'Hubs' },
  { id: 'rfq', label: 'Custom RFQ' },
  { id: 'tracking', label: 'Orders & Track' },
  { id: 'contact', label: 'Contact Us' },
];

export const TopCommandBar: React.FC<TopCommandBarProps> = ({
  activeSection,
  onNavigate,
  onOpenSearch,
  onOpenManifest,
  onOpenAccount,
  manifestUnits,
  manifestSubtotal,
  companyName,
  savedCount,
  ordersCount,
  showGstIncluded,
  onToggleGst,
  onJumpToSaved,
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Live Industrial Dispatch Marquee */}
      <div className="bg-[#121316] text-[#F4F1EA] border-b border-white/10 overflow-hidden py-1.5 text-[11px] font-mono tracking-wider uppercase">
        <div className="animate-ticker flex items-center gap-10 whitespace-nowrap">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-10 pr-10">
              <span className="inline-flex items-center gap-2 text-[#F3B08D]">
                <span className="h-2 w-2 rounded-full bg-[#D94E28] animate-pulse" />
                LIVE LINEHAUL ACTIVE · BOM / DEL / BLR / CCU CROSS-DOCKS
              </span>
              <span>FREE PTL PALLET FREIGHT ABOVE ₹25,000</span>
              <span className="text-white/50">|</span>
              <span>27 BULK PACKAGING SKUS · COURIER BAGS · CARTONS · A4 LABELS · CUSTOM RUNS</span>
              <span className="text-white/50">|</span>
              <span>18% GST B2B TAX INVOICING &amp; LIVE BACKEND ORDER LEDGER</span>
              <span className="text-white/50">|</span>
              <span>PROCUREMENT DESK: +91 22 4890 7400 · PROCUREMENT@CASELINE.IN</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Architectural Command Bar */}
      <div className="bg-[#F4F1EA]/97 sm:backdrop-blur-md sm:bg-[#F4F1EA]/90 border-b border-[#121316]/12 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 min-[1400px]:px-6 h-14 sm:h-[72px] flex items-center justify-between gap-1.5 sm:gap-2 xl:gap-2.5">
          {/* Custom Architectural Logo */}
          <button
            type="button"
            onClick={() => onNavigate('top')}
            className="group flex items-center gap-1.5 sm:gap-2 min-[1400px]:gap-2.5 text-left cursor-pointer min-w-0 shrink sm:shrink-0"
          >
            <motion.div
              whileHover={{ rotate: 90, scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="w-8 h-8 sm:w-9 sm:h-9 min-[1400px]:w-10 min-[1400px]:h-10 bg-[#121316] text-[#F4F1EA] rounded-lg sm:rounded-xl flex items-center justify-center relative overflow-hidden shadow-md shrink-0"
            >
              <Layers className="w-4 h-4 min-[1400px]:w-5 min-[1400px]:h-5 text-[#D94E28]" />
            </motion.div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-[15px] sm:text-lg min-[1400px]:text-xl tracking-tight text-[#121316] whitespace-nowrap">
                  CASELINE
                </span>
                <span className="hidden sm:inline-block xl:hidden min-[1400px]:inline-block text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#D94E28]/12 text-[#D94E28] whitespace-nowrap shrink-0">
                  B2B
                </span>
              </div>
              <p className="text-[9px] min-[1400px]:text-[9.5px] font-mono uppercase tracking-[0.06em] min-[1400px]:tracking-[0.09em] text-[#121316]/60 hidden sm:block whitespace-nowrap">
                Secure Bulk Packaging &amp; Transit
              </p>
            </div>
          </button>

          {/* Desktop Navigation Rail */}
          <nav className="hidden xl:flex items-center gap-0.5 min-[1400px]:gap-1 bg-[#EAE4D7]/85 p-1 rounded-full border border-[#121316]/10 shrink-0">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative px-1.5 min-[1340px]:px-2.5 py-1.5 rounded-full text-[11px] min-[1400px]:text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-[#F4F1EA]' : 'text-[#121316]/75 hover:text-[#121316]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 bg-[#121316] rounded-full -z-10"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right User Preference & Action Dock */}
          <div className="flex items-center gap-1 min-[1400px]:gap-1.5 shrink-0">
            {/* Search Palette Trigger */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenSearch}
              title="Search Packaging SKUs (Cmd+K)"
              className="flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-lg sm:rounded-xl bg-white/85 hover:bg-white border border-[#121316]/15 text-xs font-medium text-[#121316]/85 transition-shadow hover:shadow-sm cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-[#D94E28] shrink-0" />
              <span className="hidden lg:inline xl:hidden">Search SKUs</span>
              <span className="hidden sm:inline-flex xl:hidden min-[1440px]:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#EAE4D7] text-[10px] font-mono text-[#121316]/70">
                <Command className="w-2.5 h-2.5" />K
              </span>
            </motion.button>

            {/* User Preference: Ex-Works vs Incl. 18% GST */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={onToggleGst}
              title="Toggle price display between Ex-Works and Incl. 18% GST"
              className={`hidden md:flex items-center gap-1 min-[1400px]:gap-1.5 px-2 min-[1400px]:px-2.5 py-1.5 sm:py-2 rounded-xl border text-[10.5px] min-[1400px]:text-[11px] font-mono font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                showGstIncluded
                  ? 'bg-[#245740] text-white border-[#245740]'
                  : 'bg-white/85 text-[#121316]/80 border-[#121316]/15 hover:bg-white'
              }`}
            >
              <Receipt className="w-3.5 h-3.5 shrink-0" />
              <span>{showGstIncluded ? '+18% GST' : 'Ex-Works'}</span>
            </motion.button>

            {/* Saved Favorites */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={onJumpToSaved}
              title="View Saved Packaging Favorites"
              className="relative flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-lg sm:rounded-xl bg-white/85 hover:bg-white border border-[#121316]/15 text-xs font-semibold text-[#121316] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Heart
                className={`w-3.5 h-3.5 transition-colors shrink-0 ${
                  savedCount > 0 ? 'fill-[#D94E28] text-[#D94E28]' : 'text-[#121316]/65'
                }`}
              />
              <span className="font-mono text-[11px]">{savedCount}</span>
            </motion.button>

            {/* Backend Orders Jump Pill */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onNavigate('tracking')}
              title="View Live Backend Order Ledger"
              className="hidden sm:flex items-center gap-1 min-[1400px]:gap-1.5 px-2 min-[1400px]:px-2.5 py-1.5 sm:py-2 rounded-xl bg-white/85 hover:bg-white border border-[#121316]/15 text-xs font-semibold text-[#121316] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#245740] shrink-0" />
              <span className="hidden lg:inline xl:hidden">Orders</span>
              <span className="px-1.5 py-0.2 rounded bg-[#245740]/15 text-[#245740] font-mono text-[10px] font-bold">
                {ordersCount}
              </span>
            </motion.button>

            {/* Corporate Buyer Account Trigger */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenAccount}
              className="hidden lg:flex items-center gap-1 min-[1400px]:gap-1.5 px-2 min-[1400px]:px-3 py-1.5 sm:py-2 rounded-xl bg-white/85 hover:bg-white border border-[#121316]/15 text-[11px] min-[1400px]:text-xs font-semibold text-[#121316] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Building2 className="w-3.5 h-3.5 text-[#D94E28] shrink-0" />
              <span className="max-w-[74px] min-[1400px]:max-w-[100px] truncate">{companyName || 'GST Profile'}</span>
            </motion.button>

            {/* Bulk Manifest Drawer Trigger */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenManifest}
              className="relative flex items-center gap-1 sm:gap-1.5 min-[1400px]:gap-2 px-2 py-1.5 sm:px-2.5 min-[1400px]:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-[11px] min-[1400px]:text-xs font-semibold shadow-md shadow-[#D94E28]/20 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <PackageCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <div className="text-left leading-tight">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span>Manifest</span>
                  <motion.span
                    key={manifestUnits}
                    initial={{ scale: 1.4 }}
                    animate={{ scale: 1 }}
                    className="px-1.5 py-0.2 rounded bg-black/25 font-mono text-[10px]"
                  >
                    {manifestUnits > 0 ? formatCompactNumber(manifestUnits) : '0'}
                  </motion.span>
                </div>
                {manifestSubtotal > 0 && (
                  <div className="text-[10px] font-mono text-white/95 hidden sm:block">
                    {formatINR(showGstIncluded ? manifestSubtotal * 1.18 : manifestSubtotal)}
                  </div>
                )}
              </div>
            </motion.button>
          </div>
        </div>

        {/* Tablet / Mobile Quick Section Strip */}
        <div className="flex xl:hidden items-center gap-1.5 overflow-x-auto px-3 sm:px-6 pb-2.5 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive ? 'bg-[#121316] text-[#F4F1EA]' : 'bg-[#EAE4D7] text-[#121316]/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold bg-[#245740]/15 text-[#245740] cursor-pointer sm:hidden"
          >
            Orders ({ordersCount})
          </button>
          <button
            type="button"
            onClick={onToggleGst}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold cursor-pointer ${
              showGstIncluded ? 'bg-[#245740] text-white' : 'bg-white text-[#121316]/80 border border-[#121316]/10'
            }`}
          >
            {showGstIncluded ? 'Incl. GST' : 'Ex-Works'}
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#D94E28]/15 text-[#D94E28] cursor-pointer"
          >
            GST Profile
          </button>
        </div>

        {/* Scroll Progress Accent Hairline */}
        <motion.div style={{ scaleX }} className="h-[2px] bg-[#D94E28] origin-left w-full" />
      </div>
    </header>
  );
};
