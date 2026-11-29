import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Copy,
  Check,
  ChevronDown,
  Send,
  CheckCircle2,
  Loader2,
  Clock,
} from 'lucide-react';
import { api } from '../lib/api';
import { BuyerAccount, ContactInquiryRecord } from '../types';

const FAQS = [
  {
    q: 'What is the minimum order quantity for bulk contract rates?',
    a: 'Trial bundles begin at 50–500 units depending on the SKU, while pallet contract pricing kicks in from 1,000 to 25,000+ units with automated tier discounts applied directly in your manifest.',
  },
  {
    q: 'Do you provide 18% GST tax invoices and e-Waybills for B2B buyers?',
    a: 'Yes. Enter your 15-digit GSTIN and optional Purchase Order (PO) number at checkout to receive a compliant tax invoice eligible for full GST input tax credit along with an automated e-Waybill on dispatches above ₹50,000.',
  },
  {
    q: 'How fast do pallet orders reach company receiving docks?',
    a: 'Orders staged before regional hub gate cut-offs dispatch same-day or within 24 hours from Mumbai, Gurugram, Bengaluru, or Kolkata. PTL pallet freight is free above ₹25,000 and dedicated FTL trucks are free above ₹95,000.',
  },
  {
    q: 'Can we test physical sample cartons or bags before placing a truckload order?',
    a: 'Yes—use the inquiry form on this section and select "Sample Swatch & Load-Test Kit" to receive a couriered swatch kit of our 5-ply board, 65μ/75μ mailers, and 23μ stretch wrap within 48 hours.',
  },
];

interface ContactSectionProps {
  buyerAccount: BuyerAccount | null;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ buyerAccount }) => {
  const [name, setName] = useState(buyerAccount?.contactName || '');
  const [companyName, setCompanyName] = useState(buyerAccount?.companyName || '');
  const [email, setEmail] = useState(buyerAccount?.email || '');
  const [phone, setPhone] = useState(buyerAccount?.phone || '');
  const [topic, setTopic] = useState('Bulk Container Pricing & Annual Contract');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<ContactInquiryRecord | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    if (buyerAccount) {
      setName((v) => v || buyerAccount.contactName);
      setCompanyName((v) => v || buyerAccount.companyName);
      setEmail((v) => v || buyerAccount.email);
      setPhone((v) => v || buyerAccount.phone);
    }
  }, [buyerAccount]);

  const copyValue = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedField(key);
    setTimeout(() => setCopiedField((prev) => (prev === key ? null : prev)), 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name,
        companyName,
        email,
        phone,
        topic,
        message,
      });
      setReceipt(res.inquiry);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-28 py-16 lg:py-24 bg-[#F4F1EA] border-b border-[#121316]/12"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Direct Channels + Interactive FAQ Accordion */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
                Contact Procurement &amp; Freight Ops
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#121316] mt-1">
                Direct Enterprise Desk &amp; Dispatch Support
              </h2>
              <p className="text-sm text-[#121316]/75 mt-2 leading-relaxed">
                Need multi-plant contract pricing, GST credit onboarding, or scheduled dock deliveries? Reach our industrial sales desk directly or browse rapid procurement answers below.
              </p>
            </div>

            {/* Direct Channels Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <motion.div
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl p-4 border border-[#121316]/12 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Phone className="w-4 h-4 text-[#D94E28]" />
                  <button
                    type="button"
                    onClick={() => copyValue('phone', '+91 22 4890 7400')}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EAE4D7] hover:bg-[#121316] hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedField === 'phone' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedField === 'phone' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="font-display font-bold text-base text-[#121316]">+91 22 4890 7400</div>
                <div className="text-[11px] font-mono text-[#121316]/60 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Mon–Sat · 08:30–20:00 IST
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl p-4 border border-[#121316]/12 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Mail className="w-4 h-4 text-[#245740]" />
                  <button
                    type="button"
                    onClick={() => copyValue('email', 'procurement@caseline.in')}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EAE4D7] hover:bg-[#121316] hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedField === 'email' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedField === 'email' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="font-display font-bold text-base text-[#121316] truncate">
                  procurement@caseline.in
                </div>
                <div className="text-[11px] font-mono text-[#121316]/60">
                  Response SLA &lt; 2 Business Hours
                </div>
              </motion.div>
            </div>

            <div className="bg-[#121316] text-white rounded-2xl p-5 flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#D94E28] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="font-mono text-[10px] text-[#F3B08D] uppercase">
                  Headquarters &amp; Automated Cross-Dock Hub
                </div>
                <div className="font-display font-bold text-sm">
                  Caseline Supply &amp; Transit LLP
                </div>
                <p className="text-white/70">
                  Plot C-19, Taloja MIDC Industrial Corridor, Navi Mumbai, Maharashtra 410208, India
                </p>
              </div>
            </div>

            {/* Smooth Animated FAQ Accordion */}
            <div className="space-y-2.5 pt-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#121316]/60">
                Procurement &amp; Dispatch FAQs
              </div>
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="bg-white rounded-xl border border-[#121316]/12 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#121316] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.25 }}
                        className="shrink-0 text-[#D94E28]"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3.5 text-xs text-[#121316]/72 leading-relaxed border-t border-[#121316]/8 pt-2.5">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Contact Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            className="lg:col-span-6 min-w-0 bg-white rounded-2xl border border-[#121316]/15 p-4 sm:p-8 shadow-xl"
          >
            {receipt ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-6 space-y-5"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#245740]/15 text-[#245740] text-xs font-mono font-bold">
                  <CheckCircle2 className="w-4 h-4" /> INQUIRY LOGGED IN DESK QUEUE
                </div>
                <h3 className="font-display font-extrabold text-2xl text-[#121316]">
                  Ticket {receipt.inquiryCode} Received
                </h3>
                <p className="text-sm text-[#121316]/75">
                  Thank you, <strong>{receipt.name}</strong>. Our regional account specialist has received your inquiry regarding{' '}
                  <strong>{receipt.topic}</strong> and will reply to <strong>{receipt.email}</strong> within 2 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#121316] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#121316]/10">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#121316]">
                    Message Dispatch &amp; Bulk Sales Desk
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#245740]/15 text-[#245740] font-bold">
                    LIVE DESK SYNC
                  </span>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Your Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Company Name
                    </label>
                    <input
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Company / Warehouse"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Corporate Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.in"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                    Inquiry Category
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                  >
                    <option>Bulk Container Pricing &amp; Annual Contract</option>
                    <option>Sample Swatch &amp; Load-Test Kit Request</option>
                    <option>Interstate Pallet Transfer &amp; Hub Scheduling</option>
                    <option>GST Input Credit / Net-30 Account Onboarding</option>
                    <option>Existing Consignment Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                    Project / Volume Details *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share target SKUs, monthly box/bag count, or warehouse destination pincodes..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  className="w-full py-3.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Sending to Desk...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Send Inquiry to Caseline Desk
                    </>
                  )}
                </motion.button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
