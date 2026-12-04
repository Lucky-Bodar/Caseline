import React, { useEffect, useState } from 'react';
import { CheckCircle2, Heart, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { resolveUnitPrice } from '../lib/api';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isSaved,
  onClose,
  onToggleSave,
  onAddToCart,
}) => {
  const [activePhoto, setActivePhoto] = useState<'primary' | 'secondary'>('primary');
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (!product) return;
    setActivePhoto('primary');
    setSelectedVariant(product.variants?.[0]);
    setQuantity(product.tiers[0].minQty);
  }, [product]);

  if (!product) return null;

  const currentUnitPrice = resolveUnitPrice(product, quantity);
  const totalPrice = Math.round(currentUnitPrice * quantity);
  const photoSrc =
    activePhoto === 'secondary' && product.secondaryImageUrl
      ? product.secondaryImageUrl
      : product.imageUrl;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 sm:backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] overflow-y-auto animate-modal-pop"
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Image Gallery */}
          <div className="md:col-span-5 bg-slate-50 p-4 sm:p-6 flex flex-col justify-between gap-4 border-b md:border-b-0 md:border-r border-slate-200">
            <div className="relative aspect-square rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <img src={photoSrc} alt={product.name} className="w-full h-full object-cover" />
              {product.badge && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                  {product.badge}
                </span>
              )}
            </div>

            {product.secondaryImageUrl && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActivePhoto('primary')}
                  className={`h-20 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                    activePhoto === 'primary' ? 'border-[#2563EB]' : 'border-slate-200 opacity-75'
                  }`}
                >
                  <img src={product.imageUrl} alt="Main view" className="w-full h-full object-cover" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhoto('secondary')}
                  className={`h-20 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                    activePhoto === 'secondary' ? 'border-[#2563EB]' : 'border-slate-200 opacity-75'
                  }`}
                >
                  <img
                    src={product.secondaryImageUrl}
                    alt="Alternate view"
                    className="w-full h-full object-cover"
                  />
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-xs text-slate-600 pt-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Ships in {product.leadTimeDays} day(s) · Free delivery ₹2,500+</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Quality checked before dispatch</span>
              </div>
            </div>
          </div>

          {/* Right Product Info & Order Controls */}
          <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#2563EB]">{product.categoryName}</span>
                  <h2 className="font-bold text-xl sm:text-2xl text-slate-900 mt-0.5">
                    {product.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Item Code: {product.sku}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleSave(product.id)}
                    aria-label="Save item"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${
                      isSaved
                        ? 'bg-rose-500 border-rose-500 text-white'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{product.fullDesc}</p>

              {/* Simple Spec Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 rounded-2xl p-3.5 border border-slate-200 text-xs">
                <div>
                  <div className="text-slate-400 font-medium">Size</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{product.specDimensions}</div>
                </div>
                <div>
                  <div className="text-slate-400 font-medium">Material</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{product.specMaterial}</div>
                </div>
                <div>
                  <div className="text-slate-400 font-medium">Strength</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{product.specStrength}</div>
                </div>
              </div>

              {/* Key Highlights */}
              <div className="space-y-1.5">
                {product.highlights.map((h) => (
                  <div key={h} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {/* Optional Variant Selection */}
              {product.variants && product.variants.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">Choose Style / Color</div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                          selectedVariant === v
                            ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pack Options */}
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">Pick a Pack Discount</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {product.tiers.map((tier) => {
                    const active = quantity === tier.minQty;
                    return (
                      <button
                        key={tier.label}
                        type="button"
                        onClick={() => setQuantity(tier.minQty)}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                          active
                            ? 'bg-blue-50 border-[#2563EB] text-[#1D4ED8]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold truncate">{tier.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">₹{tier.unitPrice.toFixed(2)} ea</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Stepper & Add to Cart */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center justify-between sm:justify-start gap-4">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(product.tiers[0].minQty, q - product.packMultiple))}
                    className="w-8 h-8 rounded-lg hover:bg-white text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm font-bold text-slate-900 min-w-[60px] text-center">
                    {quantity.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + product.packMultiple)}
                    className="w-8 h-8 rounded-lg hover:bg-white text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="text-xs text-slate-500">₹{currentUnitPrice.toFixed(2)} per unit</div>
                  <div className="text-2xl font-extrabold text-slate-900">
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity, selectedVariant);
                  onClose();
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
              >
                Add {quantity.toLocaleString('en-IN')} to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
