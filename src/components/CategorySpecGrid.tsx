import React from 'react';
import { motion } from 'framer-motion';
import { Box, Shield, Lock, Wind, Disc, Tag, Sparkles, ArrowUpRight } from 'lucide-react';

interface CategorySpecGridProps {
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  counts: Record<string, number>;
}

const CATEGORIES = [
  {
    id: 'all',
    code: '00',
    title: 'All Bulk SKUs',
    spec: 'FULL SPECIFICATION INDEX',
    desc: 'Complete mill-direct packaging matrix',
    icon: Box,
  },
  {
    id: 'cartons',
    code: '01',
    title: 'Plain & Export Cartons',
    spec: '3-PLY / 5-PLY / 7-PLY KRAFT',
    desc: 'ECT 32–71 shippers & partitioned boxes',
    icon: Box,
  },
  {
    id: 'mailers',
    code: '02',
    title: 'Courier & Colour Bags',
    spec: '55–75μ CO-EX · QR · BIO',
    desc: 'White, marketplace, colored & eco mailers',
    icon: Shield,
  },
  {
    id: 'pouches',
    code: '03',
    title: 'Zip Lock & Clear BOPP',
    spec: '40–80μ CLEAR & FROSTED',
    desc: 'Grip-seal zip bags & garment BOPP pouches',
    icon: Lock,
  },
  {
    id: 'cushion',
    code: '04',
    title: 'Bubble Bags & Void Fill',
    spec: 'PADDED MAILERS & HEX KRAFT',
    desc: 'Bubble courier bags, air rolls & kraft wrap',
    icon: Wind,
  },
  {
    id: 'securing',
    code: '05',
    title: 'Tape, Film & Bulk Sacks',
    spec: '23μ LLDPE · 46μ BOPP · 50KG',
    desc: 'Stretch pallet film, tapes & woven sacks',
    icon: Disc,
  },
  {
    id: 'labels',
    code: '06',
    title: 'A4 Sheets & Labels',
    spec: '4-CUT A4 & 4×6 THERMAL',
    desc: 'Sticky A4 shipping sheets & barcode rolls',
    icon: Tag,
  },
  {
    id: 'custom',
    code: '07',
    title: 'Custom & Marketplace Kits',
    spec: 'LOGO PRINT · FBA · ECO KITS',
    desc: 'Custom bags/tapes, seller & eco paper kits',
    icon: Sparkles,
  },
];

export const CategorySpecGrid: React.FC<CategorySpecGridProps> = ({
  activeCategory,
  onSelectCategory,
  counts,
}) => {
  return (
    <section className="py-10 bg-[#EAE4D7]/60 border-b border-[#121316]/12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
              Material Classification Matrix
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#121316] mt-1">
              Select Packaging Engineering Line
            </h2>
          </div>
          <p className="text-xs font-mono text-[#121316]/60">
            CLICK ANY SPECIFICATION BLOCK TO FILTER BULK CATALOG
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            const itemCount = cat.id === 'all' ? counts.all || 20 : counts[cat.id] || 0;

            return (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectCategory(cat.id)}
                className={`group relative min-w-0 w-full text-left p-3 sm:p-4 rounded-xl border transition-colors cursor-pointer overflow-hidden flex flex-col justify-between min-h-[124px] sm:min-h-[142px] ${
                  active
                    ? 'bg-[#121316] text-[#F4F1EA] border-[#121316] shadow-lg'
                    : 'bg-white/95 hover:bg-white text-[#121316] border-[#121316]/12 hover:border-[#D94E28]/45'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="category-active-bar"
                    className="absolute top-0 left-0 right-0 h-1 bg-[#D94E28]"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  />
                )}

                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      active ? 'text-[#F3B08D]' : 'text-[#D94E28]'
                    }`}
                  >
                    CAT-{cat.code}
                  </span>
                  <Icon
                    className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                      active ? 'text-white/85' : 'text-[#121316]/50 group-hover:text-[#D94E28]'
                    }`}
                  />
                </div>

                <div className="my-2">
                  <div className="font-display font-bold text-sm sm:text-base leading-tight">
                    {cat.title}
                  </div>
                  <div
                    className={`text-[10px] font-mono mt-1 truncate ${
                      active ? 'text-white/65' : 'text-[#121316]/55'
                    }`}
                  >
                    {cat.spec}
                  </div>
                  <div
                    className={`text-[11px] mt-1 line-clamp-1 ${
                      active ? 'text-white/75' : 'text-[#121316]/65'
                    }`}
                  >
                    {cat.desc}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-current/10">
                  <span className="font-mono opacity-80">{itemCount} SKUs</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
