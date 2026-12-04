import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageSquare, Phone, Sparkles } from 'lucide-react';
import { api } from '../lib/api';

export const CustomAndHelpSection: React.FC = () => {
  // Custom Size / Logo Request Form
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqType, setReqType] = useState('Custom Printed Boxes');
  const [reqSize, setReqSize] = useState('');
  const [reqQty, setReqQty] = useState('250');
  const [reqNotes, setReqNotes] = useState('');
  const [reqDoneCode, setReqDoneCode] = useState('');
  const [reqError, setReqError] = useState('');
  const [reqBusy, setReqBusy] = useState(false);

  // Simple Contact Message Form
  const [msgName, setMsgName] = useState('');
  const [msgEmail, setMsgEmail] = useState('');
  const [msgPhone, setMsgPhone] = useState('');
  const [msgText, setMsgText] = useState('');
  const [msgDoneCode, setMsgDoneCode] = useState('');
  const [msgError, setMsgError] = useState('');
  const [msgBusy, setMsgBusy] = useState(false);

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqError('');
    setReqBusy(true);
    try {
      const res = await api.submitCustomRequest({
        name: reqName,
        email: reqEmail,
        phone: reqPhone,
        category: reqType,
        sizeDetails: reqSize,
        quantity: Number(reqQty) || 250,
        notes: reqNotes,
      });
      setReqDoneCode(res.request.requestCode);
    } catch (err) {
      setReqError(err instanceof Error ? err.message : 'Unable to send custom request.');
    } finally {
      setReqBusy(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgError('');
    setMsgBusy(true);
    try {
      const res = await api.submitContact({
        name: msgName,
        email: msgEmail,
        phone: msgPhone,
        message: msgText,
      });
      setMsgDoneCode(res.inquiry.inquiryCode);
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setMsgBusy(false);
    }
  };

  return (
    <section id="custom-help" className="py-12 sm:py-16 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-12">
      {/* Simple 3-step Why Shop With Us Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-blue-400">Step 1 · Pick Item</div>
          <h3 className="font-bold text-lg mt-1">Plain Sizes You Know</h3>
          <p className="text-sm text-slate-300 mt-1">
            Every box, bag, tape, and bubble roll shows exact inches, clear photos, and real per-pack totals.
          </p>
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">Step 2 · Quick Order</div>
          <h3 className="font-bold text-lg mt-1">Fast 1-Minute Checkout</h3>
          <p className="text-sm text-slate-300 mt-1">
            Add items to your cart, enter your delivery address, choose UPI or Cash on Delivery, and confirm.
          </p>
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400">Step 3 · Track Live</div>
          <h3 className="font-bold text-lg mt-1">Instant Order Updates</h3>
          <p className="text-sm text-slate-300 mt-1">
            View your placed order immediately under My Orders with live tracking steps and a printable bill.
          </p>
        </div>
      </div>

      {/* Custom Order Request + Contact Help */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Simple Custom Print / Size Request */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 space-y-5 shadow-xs">
          <div className="flex items-start gap-3">
            <img
              src="/images/custom-box.jpg"
              alt="Custom printed box"
              loading="lazy"
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                <Sparkles className="w-3.5 h-3.5" />
                Custom Logo &amp; Size Orders
              </span>
              <h2 className="font-bold text-xl text-slate-900 mt-0.5">
                Need Custom Dimensions or Brand Print?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Tell us your size and quantity—we will reply with a quick price quote.
              </p>
            </div>
          </div>

          {reqDoneCode ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="font-bold text-slate-900">Request Received ({reqDoneCode})</div>
              <p className="text-xs text-slate-600">
                Our packaging team will contact you at {reqEmail || reqPhone} with a quote shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setReqDoneCode('');
                  setReqSize('');
                  setReqNotes('');
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleCustomSubmit} className="space-y-3">
              {reqError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{reqError}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="Your Name *"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  required
                  type="tel"
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="email"
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
                <select
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#2563EB]"
                >
                  <option>Custom Printed Boxes</option>
                  <option>Logo Printed Courier Bags</option>
                  <option>Logo Packing Tapes</option>
                  <option>Custom Clear Zip Bags</option>
                  <option>Unprinted Custom Size Boxes</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={reqSize}
                  onChange={(e) => setReqSize(e.target.value)}
                  placeholder="Size (e.g. 12×10×4 inches) *"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  required
                  type="number"
                  min={50}
                  value={reqQty}
                  onChange={(e) => setReqQty(e.target.value)}
                  placeholder="Quantity needed"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <textarea
                rows={2}
                value={reqNotes}
                onChange={(e) => setReqNotes(e.target.value)}
                placeholder="Any extra details (logo colors, what you are packing, etc.)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
              />

              <button
                type="submit"
                disabled={reqBusy}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-[#2563EB] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {reqBusy ? 'Sending...' : 'Request Free Quote'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Simple Contact Us Card */}
        <div
          id="contact-box"
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 space-y-5 shadow-xs"
        >
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <MessageSquare className="w-3.5 h-3.5" />
              Customer Support
            </span>
            <h2 className="font-bold text-xl text-slate-900 mt-0.5">
              Have a Question? Talk With Us
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Not sure which size box or bag fits your product? Drop a message or call directly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>+91 22 4890 7400 (Mon–Sat)</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>procurement@caseline.in</span>
            </div>
            <div className="flex items-start gap-2 sm:col-span-2">
              <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>Plot C-19, Taloja MIDC Industrial Corridor, Navi Mumbai, MH 410208</span>
            </div>
          </div>

          {msgDoneCode ? (
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#2563EB] mx-auto" />
              <div className="font-bold text-slate-900">Message Sent ({msgDoneCode})</div>
              <p className="text-xs text-slate-600">
                Thank you! We will reply to {msgEmail} shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMsgDoneCode('');
                  setMsgText('');
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-3">
              {msgError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{msgError}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={msgName}
                  onChange={(e) => setMsgName(e.target.value)}
                  placeholder="Your Name *"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  type="tel"
                  value={msgPhone}
                  onChange={(e) => setMsgPhone(e.target.value)}
                  placeholder="Phone (Optional)"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <input
                required
                type="email"
                value={msgEmail}
                onChange={(e) => setMsgEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
              />
              <textarea
                required
                rows={2}
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="How can we help you today? *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="submit"
                disabled={msgBusy}
                className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {msgBusy ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
