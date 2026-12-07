import React, { useState } from 'react';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { calculateCartTotals, resolveUnitPrice } from '../lib/api';
import { CartItem } from '../types';

interface CartPageViewProps {
  items: CartItem[];
  onGoHome: () => void;
  onGoBack: () => void;
  onUpdateQty: (productId: string, selectedVariant: string | undefined, qty: number) => void;
  onRemoveItem: (productId: string, selectedVariant: string | undefined) => void;
  onProceedToCheckout: () => void;
  onContinueShopping: () => void;
  onOpenPolicy: (docKey: string) => void;
}

export const CartPageView: React.FC<CartPageViewProps> = ({
  items,
  onGoHome,
  onGoBack,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  onContinueShopping,
  onOpenPolicy,
}) => {
  const [agreedTerms, setAgreedTerms] = useState(true);
  const totals = calculateCartTotals(items, 'Standard Delivery');

  return (
    <div className="bg-white">
      {/* Top Pale Blue B2B GST Notice Banner (Screenshot #3 exact match) */}
      <div className="bg-[#DAE5F4] py-2 px-3 text-center text-[11px] sm:text-xs text-gray-900">
        <strong className="font-bold">B2B INVOICE:</strong> Add GST number at next step on the checkout page{' '}
        <strong className="font-bold">for GST credit claim !</strong>
      </div>

      {/* Breadcrumb Bar */}
      <div className="bg-[#FAFAFA] border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-2 text-[11px] text-gray-500 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-black mr-1.5 pr-2 border-r border-gray-300 cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back</span>
          </button>
          <button type="button" onClick={onGoHome} className="hover:text-black cursor-pointer">
            Home
          </button>
          <span>|</span>
          <span className="font-semibold text-gray-800 uppercase">YOUR CART</span>
        </div>
      </div>

      {/* Main Cart Section */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-8 sm:py-10">
        <h1 className="text-center text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900 mb-8">
          YOUR CART
        </h1>

        {items.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <p className="text-sm text-gray-500">Your shopping cart is empty.</p>
            <button
              type="button"
              onClick={onContinueShopping}
              className="px-6 py-2.5 bg-black hover:bg-[#2B82C9] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Columns: Product Table */}
            <div className="lg:col-span-8">
              {/* Desktop/Tablet Table Header */}
              <div className="hidden md:grid grid-cols-12 bg-[#F3F3F3] border-y border-gray-200 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-800">
                <div className="col-span-6">PRODUCT</div>
                <div className="col-span-2 text-center">PRICE</div>
                <div className="col-span-2 text-center">QUANTITY</div>
                <div className="col-span-2 text-right">TOTAL</div>
              </div>

              <div className="divide-y divide-gray-200">
                {items.map((item) => {
                  const unitPrice = resolveUnitPrice(item.product, item.quantity);
                  const lineTotal = Math.round(unitPrice * item.quantity);
                  return (
                    <div
                      key={`${item.product.id}-${item.selectedVariant || ''}`}
                      className="py-5 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-12 items-center gap-4"
                    >
                      {/* Product Cell */}
                      <div className="md:col-span-6 flex items-start gap-4 min-w-0">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover border border-gray-200 shrink-0"
                        />
                        <div className="min-w-0 space-y-0.5 text-xs">
                          <div className="font-bold text-gray-900">{item.product.name}</div>
                          {item.selectedVariant && (
                            <div className="italic text-gray-500">Style: {item.selectedVariant}</div>
                          )}
                          <div className="italic text-gray-500">Size: {item.product.specDimensions}</div>
                          <div className="italic text-gray-500">Quantity: {item.quantity} Pcs</div>
                          <div className="italic text-gray-500">Delivery between: 2–4 working days.</div>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="md:col-span-2 flex md:justify-center justify-between text-xs text-gray-800">
                        <span className="md:hidden text-gray-500">Unit Price:</span>
                        <span>Rs. {unitPrice.toFixed(2)}</span>
                      </div>

                      {/* Quantity Stepper & Remove */}
                      <div className="md:col-span-2 flex flex-col items-start md:items-center gap-1">
                        <div className="inline-flex items-center border border-gray-200 h-8 bg-white">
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
                            className="w-8 h-full flex items-center justify-center text-gray-600 hover:text-black cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-medium text-gray-900">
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
                            className="w-8 h-full flex items-center justify-center text-gray-600 hover:text-black cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.selectedVariant)}
                          className="text-[11px] text-gray-500 hover:text-black underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>

                      {/* Line Total */}
                      <div className="md:col-span-2 flex md:justify-end justify-between text-xs font-semibold text-gray-900">
                        <span className="md:hidden text-gray-500">Total:</span>
                        <span>Rs. {lineTotal.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 4 Columns: Gray Summary Card */}
            <div className="lg:col-span-4 bg-[#F7F7F7] p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-gray-900">
                <span>SUBTOTAL</span>
                <span>RS. {totals.subtotal.toLocaleString('en-IN')}</span>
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

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={!agreedTerms}
                  onClick={onProceedToCheckout}
                  className="w-full py-3 bg-[#0B0C0E] hover:bg-[#2B82C9] disabled:opacity-50 text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  PROCEED TO CHECKOUT
                </button>
                <button
                  type="button"
                  onClick={onContinueShopping}
                  className="w-full py-3 bg-white hover:bg-gray-100 border border-gray-300 text-gray-900 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Repeat Pale Blue B2B GST Notice Banner */}
      <div className="bg-[#DAE5F4] py-2 px-3 text-center text-[11px] sm:text-xs text-gray-900 mt-4">
        <strong className="font-bold">B2B INVOICE:</strong> Add GST number at next step on the checkout page{' '}
        <strong className="font-bold">for GST credit claim !</strong>
      </div>
    </div>
  );
};
