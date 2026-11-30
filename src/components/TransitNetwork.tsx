import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Clock, Truck, Warehouse, ArrowRight } from 'lucide-react';
import { Hub } from '../types';

interface TransitNetworkProps {
  hubs: Hub[];
  selectedHubCode: string;
  onSelectHub: (code: string) => void;
}

export const TransitNetwork: React.FC<TransitNetworkProps> = ({
  hubs,
  selectedHubCode,
  onSelectHub,
}) => {
  const [activeCode, setActiveCode] = useState(selectedHubCode || 'BOM-HUB-01');

  useEffect(() => {
    if (selectedHubCode) setActiveCode(selectedHubCode);
  }, [selectedHubCode]);

  const activeHub = hubs.find((h) => h.code === activeCode) || hubs[0];

  if (!hubs.length || !activeHub) return null;

  return (
    <section id="network" className="scroll-mt-28 py-12 sm:py-16 lg:py-22 bg-[#EAE4D7]/60 border-b border-[#121316]/12">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
              Transfer &amp; Fleet Distribution Grid
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#121316] mt-1">
              Regional Pallet Transfer Hubs
            </h2>
            <p className="text-sm text-[#121316]/70 mt-1.5 max-w-2xl">
              Every bulk order routes from the closest automated cross-dock terminal to minimize surface freight distance, transit damage, and lead time.
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1.5 rounded-full bg-[#245740] text-white font-semibold self-start">
            ACTIVE DISPATCH HUB: {activeHub.code}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Left Interactive Hub Selector Cards */}
          <div className="lg:col-span-5 min-w-0 grid grid-cols-1 gap-2.5 sm:gap-3">
            {hubs.map((hub) => {
              const active = hub.code === activeHub.code;
              return (
                <button
                  key={hub.code}
                  type="button"
                  onClick={() => {
                    setActiveCode(hub.code);
                    onSelectHub(hub.code);
                  }}
                  className={`p-3.5 sm:p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 sm:gap-4 sm:hover:translate-x-1 ${
                    active
                      ? 'bg-[#121316] text-[#F4F1EA] border-[#121316] shadow-xl'
                      : 'bg-white hover:bg-white/95 text-[#121316] border-[#121316]/12'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          active ? 'bg-[#D94E28]' : 'bg-[#245740]'
                        }`}
                      />
                      <span className="font-mono text-[11px] font-bold tracking-wider">
                        {hub.code}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          active ? 'bg-white/15 text-[#F3B08D]' : 'bg-[#EAE4D7] text-[#121316]/70'
                        }`}
                      >
                        {hub.activeTrucks} TRUCKS READY
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg">{hub.city}</h3>
                    <p className={`text-xs ${active ? 'text-white/70' : 'text-[#121316]/65'}`}>
                      {hub.corridor}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-5 h-5 shrink-0 transition-transform ${
                      active ? 'text-[#D94E28] translate-x-1' : 'text-[#121316]/35'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Animated Hub Detail & Photography Panel */}
          <div className="lg:col-span-7 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHub.code}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24 }}
                className="h-full bg-white rounded-2xl border border-[#121316]/15 overflow-hidden shadow-lg flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={activeHub.imageUrl}
                    alt={activeHub.facilityName}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/85 via-[#121316]/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 text-white">
                    <div className="text-[10px] sm:text-[11px] font-mono text-[#F3B08D] uppercase">
                      {activeHub.code} · AUTOMATED CROSS-DOCK
                    </div>
                    <div className="font-display font-extrabold text-lg sm:text-2xl mt-0.5">
                      {activeHub.facilityName}
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-3.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/10">
                      <Clock className="w-4 h-4 text-[#D94E28] mb-1.5" />
                      <div className="text-[10px] font-mono text-[#121316]/55">GATE CUT-OFF</div>
                      <div className="font-display font-bold text-sm mt-0.5">{activeHub.cutoffTime}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/10">
                      <Warehouse className="w-4 h-4 text-[#245740] mb-1.5" />
                      <div className="text-[10px] font-mono text-[#121316]/55">DAILY THROUGHPUT</div>
                      <div className="font-display font-bold text-sm mt-0.5">
                        {activeHub.dailyPalletCapacity} Pallets/Day
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/10">
                      <Truck className="w-4 h-4 text-[#121316] mb-1.5" />
                      <div className="text-[10px] font-mono text-[#121316]/55">DISPATCH SLA</div>
                      <div className="font-display font-bold text-xs mt-0.5 leading-snug">
                        {activeHub.dispatchSla}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#121316]/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-[#121316]/60">
                        <MapPin className="w-3.5 h-3.5 text-[#D94E28]" /> Zones:
                      </span>
                      {activeHub.serviceZones.map((zone) => (
                        <span
                          key={zone}
                          className="px-2.5 py-1 rounded-md bg-[#EAE4D7] text-[#121316] text-xs font-semibold"
                        >
                          {zone}
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] font-mono text-[#245740] font-bold">
                      Set as Preferred Dispatch Hub ✓
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
