import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Shirt, Cpu, Wrench, ShoppingBag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';
import { formatCompactNumber, formatINR, getActiveTier } from '../lib/format';

interface IndustryPlaybooksProps {
  products: Product[];
  showGstIncluded: boolean;
  onStageBundle: (items: Array<{ product: Product; quantity: number }>) => void;
}

const PLAYBOOKS = [
  {
    id: 'apparel',
    label: 'Apparel & Footwear',
    icon: Shirt,
    headline: 'Moisture-Sealed Garment & Retail Mailer Kit',
    summary:
      'Eliminate fabric dampness and transit tears during monsoon linehaul. Combines frosted zip inner sacks, opaque tamper-lock outer mailers, and high-tack carton sealing tape.',
    skus: [
      { matchId: 'stp-mlr-zip-1215', qty: 2500 },
      { matchId: 'stp-mlr-coex-1216', qty: 2500 },
      { matchId: 'stp-sec-tap-48', qty: 36 },
    ],
  },
  {
    id: 'electronics',
    label: 'Electronics & Fragile D2C',
    icon: Cpu,
    headline: 'Drop-Tested Cushion & Die-Cut Unbox Kit',
    summary:
      'Protect circuit boards, glassware, and gadgets with rigid 3-ply quick-lock boxes, 10 mm air-retention bubble wrap, and waterproof 4×6 barcode labels.',
    skus: [
      { matchId: 'stp-ctn-d2c-1084', qty: 1000 },
      { matchId: 'stp-csh-bub-100', qty: 4 },
      { matchId: 'stp-lbl-thrm-46', qty: 10 },
    ],
  },
  {
    id: 'auto',
    label: 'Auto Parts & Heavy B2B',
    icon: Wrench,
    headline: '50 kg Payload Triple-Wall Export Pallet Kit',
    summary:
      'Replace expensive timber crating with 7-ply triple-wall boxes, 5-ply export cartons, and 23-micron machine-grade stretch film for interstate truckloads.',
    skus: [
      { matchId: 'stp-ctn-hw-2016', qty: 250 },
      { matchId: 'stp-ctn-5p-1612', qty: 500 },
      { matchId: 'stp-sec-str-23', qty: 30 },
    ],
  },
  {
    id: 'eco',
    label: 'Sustainable Retail',
    icon: ShoppingBag,
    headline: 'Plastic-Free Kraft & Compostable Kit',
    summary:
      'Zero single-use polyethylene fulfillment using plant-starch PBAT mailers, self-interlocking honeycomb kraft wrap, and recyclable 3-ply corrugated boxes.',
    skus: [
      { matchId: 'stp-mlr-bio-1013', qty: 2500 },
      { matchId: 'stp-csh-hny-250', qty: 4 },
      { matchId: 'stp-ctn-d2c-1084', qty: 1000 },
    ],
  },
];

export const IndustryPlaybooks: React.FC<IndustryPlaybooksProps> = ({
  products,
  showGstIncluded,
  onStageBundle,
}) => {
  const [activeId, setActiveId] = useState('apparel');
  const [stagedId, setStagedId] = useState<string | null>(null);
  const gstFactor = showGstIncluded ? 1.18 : 1;

  const activePlaybook = PLAYBOOKS.find((p) => p.id === activeId) || PLAYBOOKS[0];

  const resolvedKit = useMemo(() => {
    return activePlaybook.skus
      .map((entry) => {
        const product = products.find((p) => p.id === entry.matchId);
        if (!product) return null;
        const tier = getActiveTier(product, entry.qty);
        return {
          product,
          quantity: entry.qty,
          unitPrice: tier.unitPrice,
          lineTotal: tier.unitPrice * entry.qty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [activePlaybook, products]);

  const kitTotal = resolvedKit.reduce((s, item) => s + item.lineTotal, 0);

  if (!products.length) return null;

  const handleStage = () => {
    onStageBundle(resolvedKit.map((item) => ({ product: item.product, quantity: item.quantity })));
    setStagedId(activePlaybook.id);
    setTimeout(() => setStagedId(null), 2000);
  };

  return (
    <section className="py-14 lg:py-18 bg-[#EAE4D7]/65 border-b border-[#121316]/12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
              Curated Sector Solutions
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#121316] mt-1">
              Industry Packaging Playbooks
            </h2>
          </div>

          {/* Sector Pills */}
          <div className="flex flex-wrap gap-2">
            {PLAYBOOKS.map((pb) => {
              const Icon = pb.icon;
              const active = pb.id === activeId;
              return (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => setActiveId(pb.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                    active
                      ? 'text-white border-[#121316]'
                      : 'bg-white/85 hover:bg-white text-[#121316] border-[#121316]/12'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="playbook-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#121316] rounded-xl"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10 text-[#D94E28]" />
                  <span className="relative z-10">{pb.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
            <motion.div
              key={activePlaybook.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 bg-white rounded-2xl border border-[#121316]/15 p-4 sm:p-8 shadow-md"
            >
              <div className="lg:col-span-5 min-w-0 flex flex-col justify-between space-y-4 sm:space-y-5">
              <div>
                <div className="text-[11px] font-mono text-[#245740] font-bold uppercase">
                  RECOMMENDED BULK COMBINATION
                </div>
                <h3 className="font-display font-extrabold text-2xl text-[#121316] mt-1">
                  {activePlaybook.headline}
                </h3>
                <p className="text-sm text-[#121316]/72 mt-2.5 leading-relaxed">
                  {activePlaybook.summary}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F1EA] border border-[#121316]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono text-[#121316]/55">
                    {showGstIncluded ? 'BUNDLE TOTAL (INCL. 18% GST)' : 'BUNDLE EX-WORKS ESTIMATE'}
                  </div>
                  <div className="font-display font-extrabold text-2xl text-[#121316]">
                    {formatINR(kitTotal * gstFactor)}
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleStage}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {stagedId === activePlaybook.id ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Kit Staged!
                    </>
                  ) : (
                    <>
                      Stage Industry Kit <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {resolvedKit.map((item) => (
                <motion.div
                  key={item.product.id}
                  whileHover={{ y: -4 }}
                  className="rounded-xl border border-[#121316]/12 bg-[#F4F1EA]/70 overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden relative">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#121316]/85 text-white text-[10px] font-mono">
                      {item.product.sku}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <div className="font-display font-bold text-xs text-[#121316] leading-snug line-clamp-2">
                      {item.product.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#245740] font-semibold">
                      {formatCompactNumber(item.quantity)} units × {formatINR(item.unitPrice * gstFactor)}
                    </div>
                    <div className="text-xs font-mono font-bold text-[#121316] pt-1 border-t border-[#121316]/10">
                      {formatINR(item.lineTotal * gstFactor)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
