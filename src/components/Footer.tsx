import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import { api } from '../lib/api';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subErr, setSubErr] = useState('');

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubErr('');
    try {
      const res = await api.subscribeNewsletter(email);
      setSubMsg(res.message);
      setEmail('');
    } catch (err) {
      setSubErr(err instanceof Error ? err.message : 'Unable to subscribe');
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-200 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-800">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-lg text-white leading-none">CASELINE</div>
                <div className="text-xs text-slate-400 mt-0.5">Caseline Supply &amp; Transit LLP</div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              Simple, reliable shipping boxes, courier bags, zip pouches, bubble wrap, and shipping labels for homes, online sellers, and growing businesses across India.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-2.5 text-sm">
            <div className="font-semibold text-white text-xs uppercase tracking-wider">Quick Links</div>
            {[
              { id: 'shop', label: 'Shop All Supplies' },
              { id: 'orders', label: 'My Orders & Tracking' },
              { id: 'custom-help', label: 'Custom Logo / Size' },
              { id: 'contact-box', label: 'Contact Support' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="block text-left text-slate-400 hover:text-white transition-colors cursor-pointer text-xs sm:text-sm"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Simple Updates Box */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-semibold text-white text-xs uppercase tracking-wider">
              Get Price Updates &amp; Offers
            </div>
            {subMsg ? (
              <div className="p-3 rounded-xl bg-emerald-900/50 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{subMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-2">
                {subErr && <div className="text-xs text-rose-400">{subErr}</div>}
                <div className="flex gap-2 min-w-0">
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="submit"
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Join</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Clean Director & Company Footer */}
        <div className="text-center space-y-2">
          <div className="text-sm font-semibold text-white">Director: Lucky Bodar</div>
          <div className="text-xs font-medium text-slate-300">Caseline Supply &amp; Transit LLP</div>
          <p className="text-[11px] text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Terms &amp; Service: All orders include standard quality inspection and GST billing where applicable. Free standard delivery applies on orders of ₹2,500+ across India; orders under ₹2,500 ship at ₹150 flat rate. Dispatch times are subject to order confirmation and standard carrier schedules.
          </p>
        </div>
      </div>
    </footer>
  );
};
