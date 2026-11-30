import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, Boxes, Scale, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';
import { formatCompactNumber, formatINR, getActiveTier } from '../lib/format';

interface PalletPlannerProps {
  products: Product[];
  onStageBundle: (items: Array<{ product: Product; quantity: number }>) => void;
}

const VEHICLE_MODES = [
  { id: 'ptl', name: 'Part-Truckload (1–4 Pallets)', maxPallets: 4, maxKg: 3000 },
  { id: 'ftl14', name: '14-Ft Closed Container (8 Pallets)', maxPallets: 8, maxKg: 6500 },
  { id: 'ftl32', name: '32-Ft Multi-Axle Container (20 Pallets)', maxPallets: 20, maxKg: 16000 },
];

export const PalletPlanner: React.FC<PalletPlannerProps> = ({ products, onStageBundle }) => {
  const cartonSku = useMemo(
    () => products.find((p) => p.sku === 'CSL-CTN-5P16') || products[0],
    [products]
  );
  const mailerSku = useMemo(
    () => products.find((p) => p.sku === 'CSL-MLR-CX65') || products[1],
    [products]
  );
  const filmSku = useMemo(
    () => products.find((p) => p.sku === 'CSL-SEC-ST23') || products[2],
    [products]
  );

  const [cartonQty, setCartonQty] = useState(2500);
  const [mailerQty, setMailerQty] = useState(10000);
  const [filmQty, setFilmQty] = useState(30);
  const [vehicleId, setVehicleId] = useState('ftl14');
  const [stagedSuccess, setStagedSuccess] = useState(false);

  const metrics = useMemo(() => {
    if (!cartonSku || !mailerSku || !filmSku) {
      return { pallets: 0, weightKg: 0, totalCost: 0, utilization: 0 };
    }
    const pallets =
      cartonQty / cartonSku.palletCapacity +
      mailerQty / mailerSku.palletCapacity +
      filmQty / filmSku.palletCapacity;

    const weightKg =
      (cartonQty * cartonSku.unitWeightGrams +
        mailerQty * mailerSku.unitWeightGrams +
        filmQty * filmSku.unitWeightGrams) /
      1000;

    const totalCost =
      getActiveTier(cartonSku, cartonQty).unitPrice * cartonQty +
      getActiveTier(mailerSku, mailerQty).unitPrice * mailerQty +
      getActiveTier(filmSku, filmQty).unitPrice * filmQty;

    const vehicle = VEHICLE_MODES.find((v) => v.id === vehicleId) || VEHICLE_MODES[1];
    const utilization = Math.min(100, Math.round((pallets / vehicle.maxPallets) * 100));

    return {
      pallets: Math.max(0.2, Math.round(pallets * 10) / 10),
      weightKg: Math.round(weightKg),
      totalCost,
      utilization,
      vehicle,
    };
  }, [cartonSku, mailerSku, filmSku, cartonQty, mailerQty, filmQty, vehicleId]);

  if (!cartonSku || !mailerSku || !filmSku) return null;

  const handleLoadKit = () => {
    const bundle: Array<{ product: Product; quantity: number }> = [];
    if (cartonQty > 0) bundle.push({ product: cartonSku, quantity: cartonQty });
    if (mailerQty > 0) bundle.push({ product: mailerSku, quantity: mailerQty });
    if (filmQty > 0) bundle.push({ product: filmSku, quantity: filmQty });
    onStageBundle(bundle);
    setStagedSuccess(true);
    setTimeout(() => setStagedSuccess(false), 2000);
  };

  return (
    <section id="planner" className="scroll-mt-28 py-12 sm:py-16 lg:py-22 bg-[#121316] text-[#F4F1EA] bg-dark-grid border-y border-white/10">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Info & Controls */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6"
          >
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#F3B08D]">
                Freight &amp; Load Engineering
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl mt-1.5">
                Interactive Pallet &amp; Truckload Planner
              </h2>
              <p className="text-sm text-white/70 mt-2 max-w-xl leading-relaxed">
                Dial in monthly warehouse replenishment across cartons, poly mailers, and stretch film to preview pallet footprint, gross cargo tonnage, and container utilization before dispatch.
              </p>
            </div>

            {/* Sliders */}
            <div className="space-y-4 bg-[#1C1E23] p-4 sm:p-6 rounded-2xl border border-white/10">
              <div>
                <div className="flex justify-between gap-2 text-xs font-mono mb-1.5">
                  <span className="text-white/80 min-w-0 truncate">5-Ply Export Master Cartons ({cartonSku.sku})</span>
                  <span className="text-[#F3B08D] font-bold shrink-0">{formatCompactNumber(cartonQty)} pcs</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={500}
                  value={cartonQty}
                  onChange={(e) => setCartonQty(Number(e.target.value))}
                  className="w-full accent-[#D94E28] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between gap-2 text-xs font-mono mb-1.5">
                  <span className="text-white/80 min-w-0 truncate">65μ Tamper-Lock Poly Mailers ({mailerSku.sku})</span>
                  <span className="text-[#F3B08D] font-bold shrink-0">{formatCompactNumber(mailerQty)} pcs</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50000}
                  step={2500}
                  value={mailerQty}
                  onChange={(e) => setMailerQty(Number(e.target.value))}
                  className="w-full accent-[#D94E28] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between gap-2 text-xs font-mono mb-1.5">
                  <span className="text-white/80 min-w-0 truncate">23μ Pallet Stretch Wrap Rolls ({filmSku.sku})</span>
                  <span className="text-[#F3B08D] font-bold shrink-0">{formatCompactNumber(filmQty)} rolls</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={240}
                  step={6}
                  value={filmQty}
                  onChange={(e) => setFilmQty(Number(e.target.value))}
                  className="w-full accent-[#D94E28] cursor-pointer"
                />
              </div>

              {/* Fleet Vehicle Selector */}
              <div className="pt-2">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-white/55 mb-2">
                  Target Linehaul Vehicle Class
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {VEHICLE_MODES.map((v) => {
                    const active = v.id === vehicleId;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVehicleId(v.id)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                          active
                            ? 'bg-[#D94E28] border-[#D94E28] text-white font-semibold'
                            : 'bg-[#121316] border-white/15 text-white/75 hover:border-white/35'
                        }`}
                      >
                        <div className="truncate">{v.name.split('(')[0]}</div>
                        <div className="text-[10px] font-mono opacity-80">Max {v.maxPallets} Pallets</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Live Telemetry Visualization */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            className="lg:col-span-5 min-w-0 bg-[#1C1E23] rounded-2xl border border-white/15 p-4 sm:p-7 space-y-5 sm:space-y-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <Truck className="w-5 h-5 text-[#D94E28]" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Computed Freight Telemetry
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#8FE0B4]">LIVE CALCULATION</span>
            </div>

            {/* Utilization Bar */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-2">
                <span className="text-white/70">CONTAINER DECK OCCUPANCY</span>
                <span className="font-bold text-white">{metrics.utilization}% FULL</span>
              </div>
              <div className="h-4 bg-[#121316] rounded-full overflow-hidden border border-white/10 p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metrics.utilization}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className={`h-full rounded-full ${
                    metrics.utilization > 85 ? 'bg-[#D94E28]' : 'bg-[#245740]'
                  }`}
                />
              </div>
              {/* Visual Euro Pallet Grid */}
              <div className="grid grid-cols-10 gap-1.5 mt-3">
                {Array.from({ length: metrics.vehicle?.maxPallets || 8 }).map((_, idx) => {
                  const filled = idx < Math.ceil(metrics.pallets);
                  return (
                    <motion.div
                      key={idx}
                      animate={{
                        scale: filled ? 1 : 0.92,
                        backgroundColor: filled ? '#D94E28' : 'rgba(255,255,255,0.08)',
                      }}
                      className="h-5 rounded-sm border border-white/10"
                    />
                  );
                })}
              </div>
            </div>

            {/* 3 KPI Boxes */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="bg-[#121316] p-2.5 sm:p-3.5 rounded-xl border border-white/10">
                <Boxes className="w-4 h-4 text-[#F3B08D] mb-1.5" />
                <div className="font-display font-extrabold text-base sm:text-xl">{metrics.pallets}</div>
                <div className="text-[9px] sm:text-[10px] font-mono text-white/55">EURO PALLETS</div>
              </div>
              <div className="bg-[#121316] p-2.5 sm:p-3.5 rounded-xl border border-white/10">
                <Scale className="w-4 h-4 text-[#8FE0B4] mb-1.5" />
                <div className="font-display font-extrabold text-base sm:text-xl">
                  {formatCompactNumber(metrics.weightKg)}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono text-white/55">GROSS KG</div>
              </div>
              <div className="bg-[#121316] p-2.5 sm:p-3.5 rounded-xl border border-white/10 min-w-0">
                <Truck className="w-4 h-4 text-[#D94E28] mb-1.5" />
                <div className="font-display font-extrabold text-sm sm:text-xl truncate">
                  {formatINR(metrics.totalCost)}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono text-white/55">EX-WORKS</div>
              </div>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLoadKit}
              className="w-full py-3.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              {stagedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Replenishment Lot Added to Manifest!
                </>
              ) : (
                <>
                  Stage Configured Lot into Dispatch Manifest
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
