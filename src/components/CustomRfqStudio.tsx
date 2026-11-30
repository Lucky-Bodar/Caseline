import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, FileSpreadsheet, ArrowRight, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { BuyerAccount, RfqRecord } from '../types';
import { formatCompactNumber } from '../lib/format';

interface CustomRfqStudioProps {
  buyerAccount: BuyerAccount | null;
}

export const CustomRfqStudio: React.FC<CustomRfqStudioProps> = ({ buyerAccount }) => {
  const [companyName, setCompanyName] = useState(buyerAccount?.companyName || '');
  const [gstin, setGstin] = useState(buyerAccount?.gstin || '');
  const [contactName, setContactName] = useState(buyerAccount?.contactName || '');
  const [email, setEmail] = useState(buyerAccount?.email || '');
  const [phone, setPhone] = useState(buyerAccount?.phone || '');
  const [category, setCategory] = useState('Custom Printed Master Cartons (5-Ply)');
  const [dimensions, setDimensions] = useState('350 × 250 × 180 mm');
  const [monthlyVolume, setMonthlyVolume] = useState(10000);
  const [printSpec, setPrintSpec] = useState('2-Color Pantone Flexo + Matte Varnish');
  const [destinationPincode, setDestinationPincode] = useState(buyerAccount?.defaultPincode || '400001');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRfq, setSubmittedRfq] = useState<RfqRecord | null>(null);
  const [recentRfqs, setRecentRfqs] = useState<RfqRecord[]>([]);

  useEffect(() => {
    if (buyerAccount) {
      setCompanyName((prev) => prev || buyerAccount.companyName);
      setGstin((prev) => prev || buyerAccount.gstin);
      setContactName((prev) => prev || buyerAccount.contactName);
      setEmail((prev) => prev || buyerAccount.email);
      setPhone((prev) => prev || buyerAccount.phone);
      setDestinationPincode((prev) => prev || buyerAccount.defaultPincode);
    }
  }, [buyerAccount]);

  useEffect(() => {
    api.listRfqs().then((res) => setRecentRfqs(res.rfqs)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitRfq({
        companyName,
        gstin,
        contactName,
        email,
        phone,
        category,
        dimensions,
        monthlyVolume,
        printSpec,
        destinationPincode,
        notes,
      });
      setSubmittedRfq(res.rfq);
      setRecentRfqs((prev) => [res.rfq, ...prev].slice(0, 6));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit RFQ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rfq" className="scroll-mt-28 py-12 sm:py-16 lg:py-22 bg-[#F4F1EA] border-b border-[#121316]/12">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Engineering Overview + Real Custom Box Photo */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            className="lg:col-span-5 min-w-0 space-y-5 sm:space-y-6"
          >
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D94E28] font-semibold">
                Bespoke Die-Cut &amp; Branded Runs
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#121316] mt-1">
                Custom Contract &amp; Print RFQ Desk
              </h2>
              <p className="text-sm text-[#121316]/75 mt-2 leading-relaxed">
                Require custom corrugated dimensions, anti-counterfeit tear-tapes, multi-color flexo poly bags, or scheduled monthly blanket releases? Submit specifications for CAD dielines and contract pricing.
              </p>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-[#121316]/15 shadow-lg aspect-[16/10] w-full">
              <img
                src="/images/custom-box.jpg"
                alt="Custom die-cut corrugated shipping packaging"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121316]/85 via-[#121316]/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="text-[10px] font-mono text-[#F3B08D]">CAD ENGINEERING TURNAROUND</div>
                <div className="font-display font-bold text-lg">
                  72-Hour Structural Sample &amp; Print Proof
                </div>
              </div>
            </div>

            {/* Live Recent RFQ Queue from DB */}
            {recentRfqs.length > 0 && (
              <div className="bg-white rounded-2xl p-5 border border-[#121316]/12 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-[#121316] flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-[#245740]" />
                    RECENT RFQ LOGS ({recentRfqs.length})
                  </span>
                  <span className="text-[#121316]/50">DB SYNCED</span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {recentRfqs.map((r) => (
                    <div
                      key={r.rfqCode}
                      className="p-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/8 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-[#121316]">{r.rfqCode}</div>
                        <div className="text-[11px] text-[#121316]/70 truncate">
                          {r.companyName} · {formatCompactNumber(r.monthlyVolume)} units
                        </div>
                      </div>
                      <span className="shrink-0 px-2 py-0.5 rounded bg-[#245740]/15 text-[#245740] text-[10px] font-mono font-semibold">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            className="lg:col-span-7 min-w-0 bg-white rounded-2xl border border-[#121316]/15 p-4 sm:p-8 shadow-xl"
          >
            {submittedRfq ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-6 space-y-5"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#245740]/15 text-[#245740] text-xs font-mono font-bold">
                  <CheckCircle2 className="w-4 h-4" /> RFQ LOGGED IN PRODUCTION QUEUE
                </div>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#121316]">
                  Reference ID: {submittedRfq.rfqCode}
                </h3>
                <p className="text-sm text-[#121316]/75">
                  Thank you, <strong>{submittedRfq.contactName}</strong> ({submittedRfq.companyName}). Our packaging engineering desk has received your specification for{' '}
                  <strong>{formatCompactNumber(submittedRfq.monthlyVolume)} units/month</strong>.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F4F1EA] p-4 rounded-xl border border-[#121316]/12 text-xs font-mono">
                  <div>
                    <div className="text-[#121316]/55">INDICATIVE EX-WORKS RATE</div>
                    <div className="font-bold text-sm text-[#D94E28] mt-0.5">
                      {submittedRfq.estimatedUnitRange}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#121316]/55">SPECIFICATION</div>
                    <div className="font-bold text-sm text-[#121316] mt-0.5">
                      {submittedRfq.dimensions} · {submittedRfq.printSpec}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmittedRfq(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#121316] text-white text-xs font-semibold cursor-pointer"
                >
                  Submit Another Specification
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#121316]/10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#D94E28]" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider">
                      Specification &amp; Corporate Intake Form
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[#121316]/55">MOQ 500+ UNITS</span>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Company / Legal Entity *
                    </label>
                    <input
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Nexus Consumer Goods Pvt Ltd"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      GSTIN (Optional for Quote)
                    </label>
                    <input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      placeholder="27AABCU9603R1ZM"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm font-mono uppercase focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Procurement Contact *
                    </label>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Corporate Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ops@company.in"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Packaging Substrate *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    >
                      <option>Custom Printed Master Cartons (5-Ply)</option>
                      <option>Custom Die-Cut D2C Mailer Boxes (3-Ply)</option>
                      <option>Custom Co-Ex Poly Mailer Bags (65-80 Micron)</option>
                      <option>Custom Printed Acrylic BOPP Tape Rolls</option>
                      <option>Compostable PBAT Custom Branded Satchels</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Dimensions (L × W × H) *
                    </label>
                    <input
                      required
                      value={dimensions}
                      onChange={(e) => setDimensions(e.target.value)}
                      placeholder="e.g. 350 × 250 × 180 mm"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm font-mono focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Monthly Volume (Units) *
                    </label>
                    <input
                      required
                      type="number"
                      min={500}
                      step={500}
                      value={monthlyVolume}
                      onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm font-mono focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Print / Finish Spec
                    </label>
                    <select
                      value={printSpec}
                      onChange={(e) => setPrintSpec(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                    >
                      <option>1-Color Black Industrial Print</option>
                      <option>2-Color Pantone Flexo + Matte Varnish</option>
                      <option>Full CMYK Litho Lamination</option>
                      <option>Unprinted Blank Custom Die-Cut</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                      Delivery Pincode
                    </label>
                    <input
                      value={destinationPincode}
                      onChange={(e) => setDestinationPincode(e.target.value)}
                      placeholder="400001"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm font-mono focus:outline-none focus:border-[#D94E28]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#121316]/65 mb-1">
                    Load / Moisture / Barrier Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specify payload kg, export humid cold-chain need, or inside-box printing..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F1EA] border border-[#121316]/15 text-sm focus:outline-none focus:border-[#D94E28]"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  className="w-full py-3.5 rounded-xl bg-[#121316] hover:bg-[#D94E28] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Registering Custom RFQ...
                    </>
                  ) : (
                    <>
                      Generate Indicative Quote &amp; Lock Engineering Review
                      <ArrowRight className="w-4 h-4" />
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
