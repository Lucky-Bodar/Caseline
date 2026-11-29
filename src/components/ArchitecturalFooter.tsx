import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Layers, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../lib/api';

interface ArchitecturalFooterProps {
  onNavigate: (section: string) => void;
}

export const ArchitecturalFooter: React.FC<ArchitecturalFooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subMessage, setSubMessage] = useState('');
  const [subError, setSubError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    try {
      const res = await api.subscribeNewsletter({ email, company });
      setSubMessage(res.message);
      setEmail('');
      setCompany('');
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Subscription failed');
    }
  };

  return (
    <footer className="bg-[#121316] text-[#F4F1EA] pt-16 pb-10 overflow-hidden border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          {/* Left Identity & Headquarters */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#D94E28] flex items-center justify-center">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-display font-extrabold text-xl tracking-tight">CASELINE</div>
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">
                  Caseline Supply &amp; Transit LLP
                </div>
              </div>
            </div>
            <p className="text-xs text-white/65 leading-relaxed max-w-sm">
              Dedicated industrial &amp; bulk transit packaging partner engineered for high-throughput D2C hubs, manufacturers, and pan-India surface logistics operators.
            </p>
            <div className="space-y-2 text-xs font-mono text-white/75">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D94E28] shrink-0 mt-0.5" />
                <span>Plot C-19, Taloja MIDC Industrial Corridor, Navi Mumbai, MH 410208</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D94E28] shrink-0" />
                <span>+91 22 4890 7400 (Mon–Sat · 08:30–20:00 IST)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D94E28] shrink-0" />
                <span>procurement@caseline.in</span>
              </div>
            </div>
          </div>

          {/* Center Architectural Navigation & Corridor Status */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#F3B08D]">
                Procurement Platform
              </div>
              {[
                { id: 'catalog', label: 'Bulk SKU Index' },
                { id: 'planner', label: 'Pallet Load Planner' },
                { id: 'about', label: 'About Us' },
                { id: 'network', label: 'Regional Hubs' },
                { id: 'rfq', label: 'Custom Die-Cut RFQ' },
                { id: 'tracking', label: 'Consignment Tracker' },
                { id: 'contact', label: 'Contact Us' },
              ].map((link) => (
                <motion.button
                  key={link.id}
                  type="button"
                  whileHover={{ x: 4 }}
                  onClick={() => onNavigate(link.id)}
                  className="block text-left text-white/75 hover:text-[#D94E28] transition-colors cursor-pointer"
                >
                  {link.label}
                </motion.button>
              ))}
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#F3B08D]">
                Hub Gate Telemetry
              </div>
              {[
                { code: 'BOM-HUB-01', city: 'Navi Mumbai' },
                { code: 'DEL-HUB-02', city: 'Gurugram NCR' },
                { code: 'BLR-HUB-03', city: 'Bengaluru' },
                { code: 'CCU-HUB-04', city: 'Kolkata' },
              ].map((hub) => (
                <div key={hub.code} className="flex items-center gap-2 text-white/75 font-mono text-[11px]">
                  <span className="h-2 w-2 rounded-full bg-[#4ADE80] animate-pulse" />
                  <span>{hub.code}</span>
                  <span className="text-white/40">· {hub.city}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Quarterly Rate-Card Subscription */}
          <div className="lg:col-span-4 bg-[#1C1E23] p-6 rounded-2xl border border-white/10 space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#F3B08D]">
              Quarterly Kraft &amp; Polymer Index
            </div>
            <h3 className="font-display font-bold text-lg">
              Receive Contract Bulk Rate Cards
            </h3>
            <p className="text-xs text-white/65">
              Get mill-rate updates for virgin kraft cartons, LDPE resin index shifts, and FTL freight schedules.
            </p>
            {subMessage ? (
              <div className="p-3 rounded-xl bg-[#245740] text-white text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{subMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5 pt-1">
                {subError && <div className="text-xs text-red-400">{subError}</div>}
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company Name (Optional)"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#121316] border border-white/15 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#D94E28]"
                />
                <div className="flex gap-2 min-w-0">
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="buyer@company.in"
                    className="flex-1 min-w-0 px-3 sm:px-3.5 py-2 rounded-lg bg-[#121316] border border-white/15 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#D94E28]"
                  />
                  <button
                    type="submit"
                    className="shrink-0 px-3.5 sm:px-4 py-2 rounded-lg bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    Join <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Oversized Architectural Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          className="pt-8 pb-4 select-none overflow-hidden"
        >
          <div className="font-display font-extrabold text-[15vw] lg:text-[156px] leading-[0.85] tracking-tighter text-white/[0.05] text-center">
            CASELINE
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-[11px] font-mono text-white/45 border-t border-white/10">
          <span>© 2026 CASELINE SUPPLY &amp; TRANSIT LLP · ALL RIGHTS RESERVED</span>
          <span>18% GST INPUT CREDIT · E-WAYBILL READY · NAVI MUMBAI JURISDICTION</span>
        </div>
      </div>
    </footer>
  );
};
