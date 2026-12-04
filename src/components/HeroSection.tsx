import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Truck } from 'lucide-react';

interface HeroSectionProps {
  onSelectCategory: (catId: string) => void;
  onNavigate: (sectionId: string) => void;
}

const FEATURED_GROUPS = [
  {
    id: 'boxes',
    title: 'Shipping Boxes',
    subtitle: '3-Ply, 5-Ply & Heavy Cartons',
    image: '/images/carton-5ply.jpg',
    tag: 'From ₹11.50 / box',
  },
  {
    id: 'courier-bags',
    title: 'Courier Bags',
    subtitle: 'White, Colour & Pocket Pouches',
    image: '/images/white-courier-bag.jpg',
    tag: 'From ₹2.35 / bag',
  },
  {
    id: 'bubble-wrap',
    title: 'Bubble Wrap & Paper',
    subtitle: 'Padded Envelopes & Cushion Rolls',
    image: '/images/bubble-roll.jpg',
    tag: 'Fragile Protection',
  },
  {
    id: 'zip-bags',
    title: 'Zip & Clear Bags',
    subtitle: 'Zip-Lock, BOPP & Frosted Sleeves',
    image: '/images/ziplock-bags.jpg',
    tag: 'From ₹1.05 / bag',
  },
];

const QUICK_MORE = [
  { id: 'tape-film', label: 'Packing Tapes & Stretch' },
  { id: 'labels', label: 'A4 & Thermal Labels' },
  { id: 'custom', label: 'Custom Logo Print' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onSelectCategory, onNavigate }) => {
  return (
    <section className="hero-soft-gradient border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-7 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left Intro Copy */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 min-w-0 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl sm:rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold max-w-full">
              <Truck className="w-3.5 h-3.5 shrink-0" />
              <span>Free delivery across India on orders ₹2,500+</span>
            </div>

            <h1 className="font-bold text-[26px] sm:text-4xl lg:text-5xl tracking-tight text-slate-900 leading-[1.12]">
              Simple, strong packaging supplies delivered to your door.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Shop ready-to-ship cardboard boxes, waterproof courier bags, zip-lock pouches, bubble wrap, packing tapes, and shipping labels—pick your pack size and check out in under a minute.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  onNavigate('shop');
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <span>Browse All Products</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('custom-help')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 active:scale-[0.98] border border-slate-300 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Order Custom Print / Size</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-3 border-t border-slate-200 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Pack discounts built in</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>18% GST tax bill included</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>24h dispatch &amp; live tracking</span>
              </div>
            </div>
          </div>

          {/* Right Category Visual Cards */}
          <div className="lg:col-span-6 min-w-0 space-y-3">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {FEATURED_GROUPS.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(group.id);
                    onNavigate('shop');
                  }}
                  className="group bg-white rounded-xl sm:rounded-2xl border border-slate-200 hover:border-[#2563EB] hover:-translate-y-1 active:scale-[0.98] overflow-hidden text-left shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col min-w-0"
                >
                  <div className="relative h-24 sm:h-40 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={group.image}
                      alt={group.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-white/95 text-slate-800 text-[10px] sm:text-xs font-semibold shadow-xs max-w-[90%] truncate">
                      {group.tag}
                    </span>
                  </div>
                  <div className="p-2.5 sm:p-4">
                    <div className="font-bold text-xs sm:text-base text-slate-900 group-hover:text-[#2563EB] transition-colors truncate">
                      {group.title}
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {group.subtitle}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">More:</span>
              {QUICK_MORE.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(q.id);
                    onNavigate('shop');
                  }}
                  className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-slate-200 hover:border-[#2563EB] text-[11px] font-semibold text-slate-700 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
