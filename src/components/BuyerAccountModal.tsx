import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Building2, CheckCircle2 } from 'lucide-react';
import { api } from '../lib/api';
import { BuyerAccount } from '../types';

interface BuyerAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: BuyerAccount | null;
  onAccountLoaded: (account: BuyerAccount) => void;
}

export const BuyerAccountModal: React.FC<BuyerAccountModalProps> = ({
  isOpen,
  onClose,
  account,
  onAccountLoaded,
}) => {
  const [lookupEmail, setLookupEmail] = useState('procurement@vanguardretail.in');
  const [companyName, setCompanyName] = useState(account?.companyName || '');
  const [gstin, setGstin] = useState(account?.gstin || '');
  const [contactName, setContactName] = useState(account?.contactName || '');
  const [email, setEmail] = useState(account?.email || '');
  const [phone, setPhone] = useState(account?.phone || '');
  const [defaultAddress, setDefaultAddress] = useState(account?.defaultAddress || '');
  const [defaultCity, setDefaultCity] = useState(account?.defaultCity || '');
  const [defaultPincode, setDefaultPincode] = useState(account?.defaultPincode || '');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoadDemo = async () => {
    setErrorMsg('');
    try {
      const res = await api.getBuyerAccount(lookupEmail);
      const a = res.account;
      setCompanyName(a.companyName);
      setGstin(a.gstin);
      setContactName(a.contactName);
      setEmail(a.email);
      setPhone(a.phone);
      setDefaultAddress(a.defaultAddress);
      setDefaultCity(a.defaultCity);
      setDefaultPincode(a.defaultPincode);
      onAccountLoaded(a);
      setStatusMsg(`Loaded ${a.companyName} (${a.creditTier})`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Account not found');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.saveBuyerAccount({
        email,
        companyName,
        gstin,
        contactName,
        phone,
        defaultAddress,
        defaultCity,
        defaultPincode,
      });
      onAccountLoaded(res.account);
      setStatusMsg('Corporate buyer profile saved and synced to checkout & RFQ.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save account');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121316]/65 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-[#F4F1EA] rounded-2xl border border-[#121316]/20 shadow-2xl"
          >
            <div className="px-6 py-4 bg-[#121316] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#D94E28]" />
                <span className="font-display font-bold text-lg">Corporate GST Buyer Desk</span>
              </div>
              <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Quick Lookup */}
              <div className="bg-white p-3.5 rounded-xl border border-[#121316]/12">
                <div className="text-[10px] font-mono uppercase text-[#121316]/60 mb-1.5">
                  Load Existing Corporate Profile (Demo: procurement@vanguardretail.in)
                </div>
                <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                  <input
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#F4F1EA] border border-[#121316]/15 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleLoadDemo}
                    className="shrink-0 px-3 sm:px-4 py-2 rounded-lg bg-[#245740] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Fetch Profile
                  </button>
                </div>
              </div>

              {statusMsg && (
                <div className="p-3 rounded-xl bg-[#245740]/12 text-[#245740] text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {statusMsg}
                </div>
              )}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Company Name *"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                  />
                  <input
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="GSTIN"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs font-mono uppercase"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Contact Name *"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Corporate Email *"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                  />
                </div>
                <input
                  value={defaultAddress}
                  onChange={(e) => setDefaultAddress(e.target.value)}
                  placeholder="Default Warehouse Receiving Dock Address"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={defaultCity}
                    onChange={(e) => setDefaultCity(e.target.value)}
                    placeholder="City & State"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs"
                  />
                  <input
                    value={defaultPincode}
                    onChange={(e) => setDefaultPincode(e.target.value)}
                    placeholder="Pincode"
                    className="px-3 py-2 rounded-lg bg-white border border-[#121316]/15 text-xs font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#D94E28] hover:bg-[#B63D1C] text-white text-xs font-semibold cursor-pointer"
                >
                  Save &amp; Auto-Fill All Procurement Forms
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
