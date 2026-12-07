import React, { useState } from 'react';
import { CheckCircle2, Facebook, Instagram, MessageCircle, Twitter, Youtube } from 'lucide-react';
import { api } from '../lib/api';

interface StoreFooterProps {
  onOpenPolicy: (docKey: string) => void;
  onNavigateRoute: (route: 'home' | 'collection' | 'wishlist' | 'cart' | 'orders') => void;
  onOpenChat: () => void;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({
  onOpenPolicy,
  onNavigateRoute,
  onOpenChat,
}) => {
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subErr, setSubErr] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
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
    <footer id="footer" className="bg-white text-gray-800 border-t border-gray-200 pt-10 sm:pt-12 pb-16 sm:pb-10">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6">
        {/* 4 White Columns Matching Screenshots #1, #3, #4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-gray-100">
          {/* Column 1: INFORMATION */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
              INFORMATION
            </h3>
            <ul className="space-y-1.5 text-xs text-gray-600">
              <li>
                <button type="button" onClick={() => onOpenPolicy('about')} className="hover:text-black cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-black cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-black cursor-pointer">
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('refund')} className="hover:text-black cursor-pointer">
                  Delivery &amp; Refund Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('cancellation')} className="hover:text-black cursor-pointer">
                  Cancellation Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: ACCOUNT */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
              ACCOUNT
            </h3>
            <ul className="space-y-1.5 text-xs text-gray-600">
              <li>
                <button type="button" onClick={() => onNavigateRoute('orders')} className="hover:text-black cursor-pointer">
                  My Account
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateRoute('cart')} className="hover:text-black cursor-pointer">
                  My Cart
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateRoute('wishlist')} className="hover:text-black cursor-pointer">
                  Wishlist
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: CUSTOMER SERVICES */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
              CUSTOMER SERVICES
            </h3>
            <ul className="space-y-1.5 text-xs text-gray-600">
              <li>
                <button type="button" onClick={onOpenChat} className="hover:text-black cursor-pointer">
                  Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('refund')} className="hover:text-black cursor-pointer">
                  Returns
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateRoute('collection')} className="hover:text-black cursor-pointer">
                  Site Map
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateRoute('orders')} className="hover:text-black cursor-pointer">
                  Track your order
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: NEWSLETTER */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
              NEWSLETTER
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Enter your email to receive daily news and great offers for all items !
            </p>
            {subMsg ? (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{subMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                {subErr && <div className="text-xs text-rose-600">{subErr}</div>}
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3 py-2 border border-gray-300 text-xs bg-white focus:outline-none focus:border-black"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B0C0E] hover:bg-[#2B82C9] text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  SUBSCRIBE
                </button>
              </form>
            )}

            <div className="pt-1">
              <div className="text-[11px] font-bold text-gray-900 mb-2">Stay Connected</div>
              <div className="flex items-center gap-3 text-gray-700">
                <a href="#footer" aria-label="Facebook" className="hover:text-black">
                  <Facebook className="w-3.5 h-3.5" />
                </a>
                <a href="#footer" aria-label="Twitter" className="hover:text-black">
                  <Twitter className="w-3.5 h-3.5" />
                </a>
                <a href="#footer" aria-label="Instagram" className="hover:text-black">
                  <Instagram className="w-3.5 h-3.5" />
                </a>
                <a href="#footer" aria-label="YouTube" className="hover:text-black">
                  <Youtube className="w-3.5 h-3.5" />
                </a>
                <button type="button" onClick={onOpenChat} aria-label="Chat" className="hover:text-black cursor-pointer">
                  <MessageCircle className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Director + Company + Terms */}
        <div className="pt-6 text-center space-y-1.5 text-[11px] text-gray-600">
          <div className="font-semibold text-gray-800">
            Director: Lucky Bodar &nbsp;|&nbsp; Caseline Supply &amp; Transit LLP
          </div>
          <div>All Rights Reserved © 2026 Caseline Packaging</div>
          <p className="text-[10px] text-gray-400 max-w-2xl mx-auto">
            Terms &amp; Service: All packaging supplies ship with taxes included &amp; free standard delivery across India; B2B GST invoicing available via optional GSTIN entry during checkout.
          </p>
        </div>
      </div>
    </footer>
  );
};
