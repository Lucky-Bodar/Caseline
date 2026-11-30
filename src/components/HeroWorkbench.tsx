import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, animate } from 'framer-motion';
import { ArrowRight, ShieldCheck, Truck, Layers, Sparkles, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCompactNumber, formatINR } from '../lib/format';

interface HeroWorkbenchProps {
  stats: {
    totalUnitsShipped: number;
    activeCorporateClients: number;
    dispatchHubs: number;
  };
  showGstIncluded: boolean;
  onExploreCategory: (categoryId: string) => void;
  onJumpToRfq: () => void;
}

const ESTIMATOR_PROFILES = [
  {
    id: 'cartons',
    label: '5-Ply Export Cartons',
    baseUnit: 54,
    palletUnit: 33.5,
    unitsPerPallet: 600,
    specCode: 'ECT-44 · 180 GSM',
  },
  {
    id: 'mailers',
    label: '65μ Co-Ex Poly Mailers',
    baseUnit: 4.1,
    palletUnit: 2.25,
    unitsPerPallet: 35000,
    specCode: '3-LAYER LDPE · TAMPER-LOCK',
  },
  {
    id: 'pouches',
    label: 'Zip Lock & Clear BOPP',
    baseUnit: 1.65,
    palletUnit: 0.78,
    unitsPerPallet: 55000,
    specCode: '40–50μ VIRGIN CLEAR',
  },
];

const SHOWCASE_SLIDES = [
  {
    id: 'freight',
    catId: 'cartons',
    image: '/images/hero-warehouse.jpg',
    tag: 'HUB BOM-01 · LINEHAUL STAGING',
    title: '5-Ply & 7-Ply Export Cartons',
    sub: 'Palletized double & triple-wall boxes engineered for stacked interstate highway freight.',
  },
  {
    id: 'mailers',
    catId: 'mailers',
    image: '/images/color-courier-bags.jpg',
    tag: 'CO-EX EXTRUSION · 55–75 MICRON',
    title: 'White, QR & Colour Courier Mailers',
    sub: 'Tamper-evident hot-melt poly mailers with opaque black inner layers & document sleeves.',
  },
  {
    id: 'honeycomb',
    catId: 'cushion',
    image: '/images/packing-station.jpg',
    tag: 'ECO VOID FILL · ZERO PLASTIC',
    title: 'Honeycomb Kraft & Bubble Cushioning',
    sub: 'Expandable hex kraft protection & padded bubble courier pouches for fragile SKUs.',
  },
  {
    id: 'custom',
    catId: 'custom',
    image: '/images/white-courier-bag.jpg',
    tag: 'BRANDED HARDWARE · PANTONE FLEXO',
    title: 'Custom Branded Bags, Boxes & Tapes',
    sub: 'Full-bleed printed poly mailers, branded security tapes & bespoke CAD cartons.',
  },
];

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const ctrl = animate(0, value, {
      duration: 1.25,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [value]);
  return (
    <>
      {formatCompactNumber(display)}
      {suffix}
    </>
  );
}

export const HeroWorkbench: React.FC<HeroWorkbenchProps> = ({
  stats,
  showGstIncluded,
  onExploreCategory,
  onJumpToRfq,
}) => {
  const [selectedProfileId, setSelectedProfileId] = useState('cartons');
  const [volumeIndex, setVolumeIndex] = useState(2);
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const volumeTiers = [500, 2500, 10000, 25000];
  const currentVolume = volumeTiers[volumeIndex];
  const profile = useMemo(
    () => ESTIMATOR_PROFILES.find((p) => p.id === selectedProfileId) || ESTIMATOR_PROFILES[0],
    [selectedProfileId]
  );

  const gstFactor = showGstIncluded ? 1.18 : 1;

  const estimatedUnitPrice = useMemo(() => {
    const t = volumeIndex / (volumeTiers.length - 1);
    const val = (profile.baseUnit - (profile.baseUnit - profile.palletUnit) * t) * gstFactor;
    return Math.round(val * 100) / 100;
  }, [profile, volumeIndex, gstFactor]);

  const estimatedPallets = Math.max(1, Math.ceil(currentVolume / profile.unitsPerPallet));
  const discountPct = Math.round(
    ((profile.baseUnit * gstFactor - estimatedUnitPrice) / (profile.baseUnit * gstFactor)) * 100
  );

  const activeSlide = SHOWCASE_SLIDES[slideIndex];

  return (
    <section className="relative overflow-hidden bg-blueprint-grid border-b border-[#121316]/15 pt-8 pb-14 lg:pt-12 lg:pb-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Architectural Content + Live Bulk Estimator */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-[#121316] text-[#F4F1EA] text-[10px] sm:text-[11px] font-mono tracking-wider uppercase shadow-sm max-w-full"
            >
              <span className="h-2 w-2 rounded-full bg-[#D94E28] animate-ping shrink-0" />
              <span>MILL-DIRECT INDUSTRIAL SUPPLY · PAN-INDIA PALLET TRANSFER</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-extrabold text-[28px] sm:text-5xl xl:text-[62px] leading-[1.06] sm:leading-[1.01] tracking-tight text-[#121316] break-words"
            >
              BULK TRANSIT PACKAGING{' '}
              <span className="text-[#D94E28] inline-block">ENGINEERED</span> FOR{' '}
              <span className="underline decoration-[#121316]/25 decoration-4 underline-offset-8">
                HIGH-VOLUME
              </span>{' '}
              DISPATCH.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="text-base sm:text-lg text-[#121316]/75 max-w-2xl leading-relaxed"
            >
              Direct-from-floor corrugated cartons, white &amp; colored poly mailers, zip-lock &amp; BOPP pouches, honeycomb void fill, and A4 shipping labels—shipped in palletized lots and dedicated truckloads to warehouses across India.
            </motion.p>

            {/* Interactive Instant Bulk Dispatch Estimator */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              whileHover={{ boxShadow: '0 22px 45px -15px rgba(18, 19, 22, 0.12)' }}
              className="bg-white/95 backdrop-blur-md border border-[#121316]/15 rounded-2xl p-5 shadow-lg shadow-[#121316]/5 transition-shadow"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#121316]/10">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#D94E28]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#121316]">
                    Instant Contract Rate Estimator
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#EAE4D7] text-[#121316]/75 font-semibold">
                    {showGstIncluded ? 'INCL. 18% GST' : 'EX-WORKS RATE'}
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#245740]/12 text-[#245740] font-semibold">
                    {profile.specCode}
                  </span>
                </div>
              </div>

              {/* Category Toggle with sliding pill */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
                {ESTIMATOR_PROFILES.map((item) => {
                  const active = item.id === selectedProfileId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedProfileId(item.id)}
                      className={`relative px-3 py-2.5 rounded-xl text-left text-xs font-semibold border transition-colors cursor-pointer overflow-hidden ${
                        active
                          ? 'text-white border-[#121316]'
                          : 'bg-[#F4F1EA]/75 text-[#121316]/80 border-[#121316]/10 hover:border-[#121316]/30'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-estimator-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 bg-[#121316] -z-0"
                        />
                      )}
                      <div className="relative z-10 truncate">{item.label}</div>
                      <div
                        className={`relative z-10 text-[10px] font-mono mt-0.5 ${
                          active ? 'text-[#F3B08D]' : 'text-[#121316]/50'
                        }`}
                      >
                        From {formatINR(item.palletUnit * gstFactor)}/unit
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Volume Stepper + Live Calculated Output */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-6">
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-[#121316]/65">BATCH QUANTITY</span>
                    <span className="font-bold text-[#121316]">{formatCompactNumber(currentVolume)} Units</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={volumeTiers.length - 1}
                    step={1}
                    value={volumeIndex}
                    onChange={(e) => setVolumeIndex(Number(e.target.value))}
                    className="w-full accent-[#D94E28] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#121316]/50 mt-1">
                    {volumeTiers.map((v) => (
                      <span key={v}>{formatCompactNumber(v)}</span>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-6 grid grid-cols-3 gap-1.5 sm:gap-2 bg-[#EAE4D7]/75 rounded-xl p-2.5 sm:p-3 border border-[#121316]/10">
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-mono text-[#121316]/55">UNIT RATE</div>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${selectedProfileId}-${volumeIndex}-${showGstIncluded}`}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18 }}
                        className="font-display font-bold text-sm sm:text-base text-[#121316]"
                      >
                        {formatINR(estimatedUnitPrice)}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-mono text-[#121316]/55">SAVINGS</div>
                    <div className="font-display font-bold text-sm sm:text-base text-[#245740]">-{discountPct}%</div>
                  </div>
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-mono text-[#121316]/55">PALLETS</div>
                    <div className="font-display font-bold text-sm sm:text-base text-[#D94E28]">~{estimatedPallets} PLT</div>
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onExploreCategory(selectedProfileId)}
                  className="px-5 py-2.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  Browse {profile.label}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onJumpToRfq}
                  className="px-5 py-2.5 rounded-xl bg-[#121316] hover:bg-[#23252B] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#F3B08D]" />
                  Request Custom Print / Die-Cut
                </motion.button>
              </div>
            </motion.div>

            {/* Animated Telemetry Proof Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="grid grid-cols-3 gap-1.5 sm:gap-4 pt-2 min-w-0"
            >
              <div className="min-w-0 border-l-2 border-[#D94E28] pl-2 sm:pl-3">
                <div className="font-display font-extrabold text-sm sm:text-2xl text-[#121316] truncate">
                  <AnimatedCounter value={stats.totalUnitsShipped} suffix="+" />
                </div>
                <div className="text-[9px] sm:text-[11px] font-mono text-[#121316]/60 uppercase">Units Shipped</div>
              </div>
              <div className="min-w-0 border-l-2 border-[#245740] pl-2 sm:pl-3">
                <div className="font-display font-extrabold text-sm sm:text-2xl text-[#121316] truncate">
                  <AnimatedCounter value={stats.activeCorporateClients} suffix="+" />
                </div>
                <div className="text-[9px] sm:text-[11px] font-mono text-[#121316]/60 uppercase">Client Docks</div>
              </div>
              <div className="min-w-0 border-l-2 border-[#121316] pl-2 sm:pl-3">
                <div className="font-display font-extrabold text-sm sm:text-2xl text-[#121316] truncate">
                  24h Gate
                </div>
                <div className="text-[9px] sm:text-[11px] font-mono text-[#121316]/60 uppercase">4 Cross-Docks</div>
              </div>
            </motion.div>
          </div>

          {/* Right Interactive Auto-Cycling Visual Showcase Deck + Material Cards */}
          <div
            className="lg:col-span-5 min-w-0 relative space-y-4"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Primary Interactive Showcase Carousel */}
            <div className="relative rounded-2xl overflow-hidden border border-[#121316]/15 shadow-2xl aspect-[16/11] sm:aspect-[16/10] bg-[#121316]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0.25, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => onExploreCategory(activeSlide.catId)}
                  className="absolute inset-0 cursor-pointer group"
                >
                  <img
                    src={activeSlide.image}
                    alt={activeSlide.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/90 via-[#121316]/30 to-[#121316]/15" />

                  <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#121316]/85 backdrop-blur text-[9px] sm:text-[10px] font-mono text-[#F3B08D] border border-white/15 truncate max-w-[75%]">
                      {activeSlide.tag}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/15 backdrop-blur text-[9px] sm:text-[10px] font-mono text-white shrink-0">
                      {slideIndex + 1} / {SHOWCASE_SLIDES.length}
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3 text-white">
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-lg sm:text-2xl leading-tight">
                        {activeSlide.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-white/80 mt-1 line-clamp-1 sm:line-clamp-2 max-w-sm">
                        {activeSlide.sub}
                      </p>
                    </div>
                    <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#D94E28] flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform shadow-lg">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Carousel Controls */}
              <div className="absolute top-[36%] sm:top-[38%] -translate-y-1/2 left-2.5 right-2.5 flex justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIndex((prev) => (prev - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length);
                  }}
                  aria-label="Previous showcase slide"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
                  }}
                  aria-label="Next showcase slide"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Slide Thumbnails Selector */}
            <div className="grid grid-cols-4 gap-2">
              {SHOWCASE_SLIDES.map((s, idx) => {
                const isCurrent = idx === slideIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      isCurrent
                        ? 'border-[#D94E28] shadow-md scale-[1.02]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
                    {isCurrent && !paused && (
                      <motion.div
                        key={`progress-${slideIndex}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 4.5, ease: 'linear' }}
                        className="absolute bottom-0 left-0 right-0 h-1 bg-[#D94E28] origin-left"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom Dual Feature Cards */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              <motion.div
                whileHover={{ y: -4 }}
                onClick={() => onExploreCategory('pouches')}
                className="relative rounded-2xl overflow-hidden border border-[#121316]/15 shadow-md group cursor-pointer aspect-[4/3]"
              >
                <img
                  src="/images/ziplock-bags.jpg"
                  alt="Zip lock and clear BOPP pouches"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/85 via-[#121316]/20 to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 text-white">
                  <div className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-mono text-[#F3B08D]">
                    <ShieldCheck className="w-3 h-3" /> 40–80μ CLEAR
                  </div>
                  <div className="font-display font-bold text-xs sm:text-sm leading-snug">
                    Zip Lock &amp; BOPP Bags
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                onClick={() => onExploreCategory('labels')}
                className="relative rounded-2xl overflow-hidden border border-[#121316]/15 shadow-md group cursor-pointer aspect-[4/3]"
              >
                <img
                  src="/images/a4-label-sheets.jpg"
                  alt="A4 sheets and barcode labels"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/85 via-[#121316]/20 to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 text-white">
                  <div className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-mono text-[#8FE0B4]">
                    <Truck className="w-3 h-3" /> 4-CUT A4 &amp; 4×6
                  </div>
                  <div className="font-display font-bold text-xs sm:text-sm leading-snug">
                    A4 Sheets &amp; Thermal Rolls
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Lab Certification Strip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="flex items-center justify-between gap-3 bg-white/95 border border-[#121316]/15 rounded-xl px-4 py-2.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#245740] text-white flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-[#121316]/60 uppercase">ISTA-3A Lab Verified</div>
                  <div className="text-xs font-bold text-[#121316]">Edge Crush &amp; Drop Certified</div>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-[#EAE4D7] text-[#121316]/75 font-semibold shrink-0">
                ISO 9001:2015
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
