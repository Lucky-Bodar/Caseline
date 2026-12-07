import React, { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { calculateCartTotals, resolveUnitPrice } from '../lib/api';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, selectedVariant: string | undefined, qty: number) => void;
  onRemoveItem: (productId: string, selectedVariant: string | undefined) => void;
  onProceedToNext: () => void;
  onOpenPolicy: (docKey: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToNext,
  onOpenPolicy,
}) => {
  const [agreedTerms, setAgreedTerms] = useState(true);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, 'Standard Delivery');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex justify-end no-print"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] bg-white h-full flex flex-col shadow-2xl animate-drawer-in"
      >
        {/* Top Drawer Title */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">
            YOUR CART ({items.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Cart"
            className="p-1 text-gray-500 hover:text-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-xs text-gray-500">Your cart is currently empty.</p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-black hover:bg-[#2B82C9] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : (
            items.map((item) => {
              const unitPrice = resolveUnitPrice(item.product, item.quantity);
              const lineTotal = Math.round(unitPrice * item.quantity);
              return (
                <div
                  key={`${item.product.id}-${item.selectedVariant || ''}`}
                  className="flex gap-3.5 pb-4 border-b border-gray-100"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover border border-gray-200 shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-medium text-gray-900 leading-snug">
                        {item.product.name}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.selectedVariant)}
                        aria-label="Remove item"
                        className="text-gray-400 hover:text-black border border-gray-200 w-5 h-5 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-[11px] text-gray-500">
                      {item.selectedVariant ? `${item.selectedVariant} / ` : ''}
                      {item.product.specDimensions} / {item.quantity} Pcs
                    </div>

                    <div className="text-[11px] text-gray-500">
                      Delivery between: 2–4 working days.
                    </div>

                    <div className="text-xs font-bold text-[#1E3A8A] pt-0.5">
                      Rs. {lineTotal.toLocaleString('en-IN')}
                    </div>

                    <div className="flex items-center justify-between pt-1.5">
                      <div className="inline-flex items-center border border-gray-200 h-7">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(
                              item.product.id,
                              item.selectedVariant,
                              Math.max(
                                item.product.tiers[0].minQty,
                                item.quantity - item.product.packMultiple
                              )
                            )
                          }
                          className="w-7 h-full flex items-center justify-center text-gray-600 hover:text-black cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-medium text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(
                              item.product.id,
                              item.selectedVariant,
                              item.quantity + item.product.packMultiple
                            )
                          }
                          className="w-7 h-full flex items-center justify-center text-gray-600 hover:text-black cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-medium text-gray-700">
                        Rs. {lineTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Drawer Bottom */}
        {items.length > 0 && (
          <div className="px-5 py-5 border-t border-gray-200 bg-white space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-gray-900">
              <span>SUBTOTAL</span>
              <span>Rs. {totals.subtotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="text-[11px] text-gray-600">
              Taxes Included &amp; Free Shipping!
            </div>

            <label className="flex items-center gap-2 text-[11px] text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="accent-black"
              />
              <span>
                I agree with the{' '}
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="underline hover:text-black cursor-pointer"
                >
                  terms and conditions
                </button>
              </span>
            </label>

            <button
              type="button"
              disabled={!agreedTerms}
              onClick={() => {
                onClose();
                onProceedToNext();
              }}
              className="w-full py-3 bg-[#0B0C0E] hover:bg-[#2B82C9] disabled:opacity-50 text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              PROCEED TO NEXT
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
