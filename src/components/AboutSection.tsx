import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Factory, Truck, Leaf, CheckCircle2, ArrowUpRight } from 'lucide-react';

const PILLARS = [
  {
    id: 'qa',
    label: 'Mill & Extrusion QA',
    icon: ShieldCheck,
    headline: 'Every batch is edge-crush & hot-melt peel verified before palletization.',
    body: 'Caseline operates captive corrugation lines and 3-layer blown-film extruders. Each production lot undergoes automated Edge Crush Testing (ECT), cobb moisture checks, and destructive hot-melt flap testing so cartons never collapse in humid highway transit.',
    metrics: [
      { k: 'ECT Tolerance', v: '±2% Batch Certified' },
      { k: 'Poly Opacity', v: '100% Carbon Inner Core' },
      { k: 'ISO Standard', v: 'ISO 9001:2015 Plants' },
    ],
  },
  {
    id: 'transfer',
    label: 'Bulk Transfer & Fleet',
    icon: Truck,
    headline: 'Built specifically for companies moving pallets—not single retail parcels.',
    body: 'Unlike general parcel stores, our fulfillment architecture runs on Euro pallets, corner-board bracing, 23-micron stretch containment, and scheduled milk-run FTL/PTL dispatches directly into corporate receiving docks.',
    metrics: [
      { k: 'On-Time Dock SLA', v: '99.4% Pan-India' },
      { k: 'e-Waybill & GST', v: 'Auto-Synced at Gateout' },
      { k: 'Dock Scheduling', v: 'Morning / Night Slots' },
    ],
  },
  {
    id: 'esg',
    label: 'Zero-Plastic & ESG',
    icon: Leaf,
    headline: '100% virgin recyclable kraft & CPCB-certified PBAT plant-starch films.',
    body: 'Transition your warehouse away from single-use filler without sacrificing burst strength. We stock FSC-grade unbleached kraft cartons, self-interlocking honeycomb paper wrap, and compostable plant-starch courier mailers.',
    metrics: [
      { k: 'Kraft Recyclability', v: '100% Repulpable Fiber' },
      { k: 'Bio Mailers', v: 'ISO 17088 Compostable' },
      { k: 'Water Inks', v: 'Zero-VOC Flexo Print' },
    ],
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'CAD & Spec Calibration',
    desc: 'Dimensions, payload weight, and moisture exposure mapped to exact flute & micron grades.',
  },
  {
    step: '02',
    title: 'Mill & Co-Ex Production',
    desc: 'High-speed corrugation and multi-layer polymer extrusion with custom brand flexo printing.',
  },
  {
    step: '03',
    title: 'ISTA-3A Lab Verification',
    desc: 'Sample lots tested for stack compression, seam weld shear, and drop shock resistance.',
  },
  {
    step: '04',
    title: 'GPS-Sealed Dock Transfer',
    desc: 'Stretch-wrapped pallets routed through regional cross-docks straight to your warehouse bay.',
  },
];

interface AboutSectionProps {
  onJumpToContact: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onJumpToContact }) => {
  const [activeTab, setActiveTab] = useState('qa');
  const current = PILLARS.find((p) => p.id === activeTab) || PILLARS[0];

  return (
    <section
      id="about"
      className="scroll-mt-28 py-12 sm:py-16 lg:py-24 bg-[#F4F1EA] border-b border-[#121316]/12 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Photographic Architecture */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 min-w-0 space-y-4"
          >
            <div className="relative rounded-2xl overflow-hidden border border-[#121316]/15 shadow-xl group aspect-[16/10] w-full">
              <img
                src="/images/packing-line.jpg"
                alt="Caseline warehouse team sealing and wrapping bulk pallets"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/85 via-[#121316]/20 to-transparent" />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#121316]/90 text-white text-[10px] font-mono">
                ABOUT CASELINE SUPPLY &amp; TRANSIT
              </div>
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] font-mono text-[#F3B08D]">FOUNDED FOR ENTERPRISE SCALE</div>
                  <div className="font-display font-bold text-base sm:text-lg">
                    Mill-to-Dock Packaging Partner
                  </div>
                </div>
                <Factory className="w-6 h-6 text-[#D94E28] shrink-0" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-[#121316]/12 shadow-sm">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#121316]">99.4%</div>
                <div className="text-[10px] sm:text-[11px] font-mono text-[#121316]/60 mt-0.5">
                  ZERO-DAMAGE DELIVERY RATE
                </div>
              </div>
              <div className="bg-[#121316] text-white rounded-xl p-3.5 sm:p-4 border border-[#121316] shadow-sm">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#F3B08D]">2015</div>
                <div className="text-[10px] sm:text-[11px] font-mono text-white/70 mt-0.5">
                  SERVING INDIAN WAREHOUSES
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Narrative & Interactive Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 min-w-0 space-y-6"
          >
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
                About Caseline Supply
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#121316] mt-1 leading-tight">
                Engineered Security for Companies Shipping in Volume.
              </h2>
              <p className="text-sm sm:text-base text-[#121316]/75 mt-2.5 leading-relaxed">
                <strong>Caseline Supply &amp; Transit LLP</strong> was built around one operational bottleneck: growing brands and industrial manufacturers waste margins dealing with fragmented local box brokers and inconsistent bag gauges. We unify corrugated manufacturing, tamper-evident film extrusion, and regional pallet transfer under one procurement desk.
              </p>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="bg-white rounded-2xl border border-[#121316]/15 p-5 sm:p-6 shadow-sm">
              <div className="flex flex-wrap gap-2 border-b border-[#121316]/10 pb-3.5">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  const active = pillar.id === activeTab;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setActiveTab(pillar.id)}
                      className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-[#121316]/70 hover:text-[#121316] bg-[#F4F1EA]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="about-pillar-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 bg-[#121316] rounded-xl -z-0"
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 relative z-10 text-[#D94E28]" />
                      <span className="relative z-10">{pillar.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="pt-4 space-y-4"
                >
                  <h3 className="font-display font-bold text-lg text-[#121316]">
                    {current.headline}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#121316]/72 leading-relaxed">
                    {current.body}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {current.metrics.map((m) => (
                      <div
                        key={m.k}
                        className="p-3 rounded-xl bg-[#F4F1EA] border border-[#121316]/8"
                      >
                        <div className="text-[10px] font-mono text-[#121316]/55 uppercase">
                          {m.k}
                        </div>
                        <div className="text-xs font-bold text-[#121316] mt-0.5 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#245740] shrink-0" />
                          <span>{m.v}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="text-xs font-mono text-[#121316]/65">
                NEED SAMPLE SWATCHES OR AN ANNUAL RATE CONTRACT?
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onJumpToContact}
                className="px-4 py-2 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Speak With Our Procurement Team
                <ArrowUpRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* 4-Step Animated Mill-to-Dock Workflow Strip */}
        <div className="mt-14 pt-10 border-t border-[#121316]/12">
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#121316]/60 mb-5">
            HOW CASELINE DELIVERS ZERO-DEFECT BULK RUNS
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPELINE_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
                whileHover={{ y: -4, borderColor: 'rgba(217, 78, 40, 0.5)' }}
                className="group relative bg-white rounded-2xl p-5 border border-[#121316]/12 transition-colors overflow-hidden"
              >
                <span className="absolute top-0 right-0 w-10 h-10 bg-[#D94E28]/10 rounded-bl-2xl flex items-center justify-center font-mono text-xs font-bold text-[#D94E28] group-hover:bg-[#D94E28] group-hover:text-white transition-colors">
                  {item.step}
                </span>
                <h4 className="font-display font-bold text-base text-[#121316] pr-8">
                  {item.title}
                </h4>
                <p className="text-xs text-[#121316]/70 mt-2 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
