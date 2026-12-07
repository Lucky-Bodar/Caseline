import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { resolveUnitPrice } from '../lib/api';
import { Product } from '../types';
import { HorizontalProductSlider } from './HorizontalProductSlider';

interface ProductViewProps {
  product: Product;
  relatedProducts: Product[];
  wishlistIds: string[];
  isWishlisted: boolean;
  onGoHome: () => void;
  onGoBack: () => void;
  onBackToCollection: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, qty: number, variant?: string, openDrawer?: boolean) => void;
  onBuyNow: (product: Product, qty: number, variant?: string) => void;
}

export const ProductView: React.FC<ProductViewProps> = ({
  product,
  relatedProducts,
  wishlistIds,
  isWishlisted,
  onGoHome,
  onGoBack,
  onBackToCollection,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const [activePhoto, setActivePhoto] = useState<'primary' | 'secondary'>('primary');
  const [variant, setVariant] = useState<string | undefined>(product.variants?.[0]);
  const [quantity, setQuantity] = useState<number>(product.tiers[0].minQty);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActivePhoto('primary');
    setVariant(product.variants?.[0]);
    setQuantity(product.tiers[0].minQty);
  }, [product]);

  const unitPrice = resolveUnitPrice(product, quantity);
  const totalPrice = Math.round(unitPrice * quantity);
  const hasSecondary = Boolean(product.secondaryImageUrl);

  const togglePhoto = () => {
    if (!hasSecondary) return;
    setActivePhoto((prev) => (prev === 'primary' ? 'secondary' : 'primary'));
  };

  return (
    <div className="bg-white">
      {/* Breadcrumb with Back Arrow */}
      <div className="bg-[#FAFAFA] border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-2.5 text-[11px] text-gray-500 flex flex-wrap items-center gap-1.5">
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
          <button
            type="button"
            onClick={onBackToCollection}
            className="hover:text-black cursor-pointer"
          >
            {product.categoryName}
          </button>
          <span>|</span>
          <span className="font-semibold text-gray-800 truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </span>
        </div>
      </div>

      {/* Product Detail Layout */}
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Horizontal Sliding Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div
              className="relative aspect-square bg-white border border-gray-200 overflow-hidden group"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (!hasSecondary || touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                if (Math.abs(touchStartX.current - endX) > 35) togglePhoto();
                touchStartX.current = null;
              }}
            >
              <div
                className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{
                  transform: `translate3d(-${
                    activePhoto === 'secondary' && hasSecondary ? 100 : 0
                  }%, 0, 0)`,
                }}
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover shrink-0"
                />
                {product.secondaryImageUrl && (
                  <img
                    src={product.secondaryImageUrl}
                    alt={`${product.name} alternate view`}
                    className="w-full h-full object-cover shrink-0"
                  />
                )}
              </div>

              {hasSecondary && (
                <>
                  <button
                    type="button"
                    onClick={togglePhoto}
                    aria-label="Previous product photo"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-gray-200 text-gray-800 flex items-center justify-center shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePhoto}
                    aria-label="Next product photo"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-gray-200 text-gray-800 flex items-center justify-center shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {product.secondaryImageUrl && (
              <div className="grid grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setActivePhoto('primary')}
                  className={`aspect-square border overflow-hidden cursor-pointer ${
                    activePhoto === 'primary' ? 'border-[#2B82C9] ring-1 ring-[#2B82C9]' : 'border-gray-200'
                  }`}
                >
                  <img src={product.imageUrl} alt="Front view" className="w-full h-full object-cover" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhoto('secondary')}
                  className={`aspect-square border overflow-hidden cursor-pointer ${
                    activePhoto === 'secondary' ? 'border-[#2B82C9] ring-1 ring-[#2B82C9]' : 'border-gray-200'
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
          </div>

          {/* Right Product Ordering Panel */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2B82C9]">
                {product.categoryName} · SKU: {product.sku}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {product.name}
              </h1>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-2xl font-extrabold text-[#1E3A8A]">
                  Rs. {totalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-gray-500">
                  (Rs. {unitPrice.toFixed(2)} per unit)
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Taxes included. Free Shipping on ALL orders.
              </p>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{product.fullDesc}</p>

            {/* Style / Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wide text-gray-800">
                  Style / Option: <span className="font-normal text-gray-600">{variant}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVariant(v)}
                      className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                        variant === v
                          ? 'bg-black border-black text-white font-semibold'
                          : 'bg-white border-gray-300 text-gray-800 hover:border-black'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pack Tiers */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-gray-800">
                Select Pack Size ({product.specDimensions})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {product.tiers.map((tier) => {
                  const active = quantity === tier.minQty;
                  return (
                    <button
                      key={tier.label}
                      type="button"
                      onClick={() => setQuantity(tier.minQty)}
                      className={`p-2.5 border text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-[#2B82C9] bg-[#F0F7FD] text-[#1E3A8A]'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-black'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{tier.label}</div>
                      <div className="text-[11px] text-gray-500">Rs. {tier.unitPrice.toFixed(2)} ea</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper + Add to Cart */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-gray-300 h-11 bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.max(product.tiers[0].minQty, q - product.packMultiple))
                    }
                    className="w-10 h-full flex items-center justify-center text-gray-600 hover:text-black cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-semibold text-gray-900 min-w-[60px] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + product.packMultiple)}
                    className="w-10 h-full flex items-center justify-center text-gray-600 hover:text-black cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(product, quantity, variant, true)}
                  className="flex-1 min-w-[150px] h-11 bg-black hover:bg-[#2B82C9] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  ADD TO CART
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNow(product, quantity, variant)}
                className="w-full h-11 border border-black bg-white hover:bg-gray-100 text-black text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                BUY IT NOW
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 text-xs text-gray-700 hover:text-black cursor-pointer pt-1"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                />
                <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

            {/* Specs & Delivery Assurance */}
            <div className="border-t border-gray-200 pt-4 space-y-2 text-xs text-gray-700">
              <div>
                <strong>Material:</strong> {product.specMaterial}
              </div>
              <div>
                <strong>Dimensions:</strong> {product.specDimensions}
              </div>
              <div>
                <strong>Strength:</strong> {product.specStrength}
              </div>
              <div className="pt-2 space-y-1.5">
                {product.highlights.map((h) => (
                  <div key={h} className="flex items-center gap-2 text-gray-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap gap-4 text-[11px] text-gray-500">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#2B82C9]" /> Dispatch in {product.leadTimeDays} day(s)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#2B82C9]" /> Quality Checked
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Sliding Related Products Shelf */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-gray-100 bg-[#FAFAFA]">
          <HorizontalProductSlider
            titleBlue="MORE PACKAGING"
            titleDark="SUPPLIES"
            subtitle="Slide horizontally to explore related packaging products"
            products={relatedProducts}
            wishlistIds={wishlistIds}
            onSelectProduct={onSelectProduct}
            onToggleWishlist={onToggleWishlist}
            autoSlideMs={4400}
          />
        </div>
      )}
    </div>
  );
};
