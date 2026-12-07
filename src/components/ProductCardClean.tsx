import React from 'react';
import { Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardCleanProps {
  product: Product;
  isWishlisted: boolean;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductCardClean: React.FC<ProductCardCleanProps> = ({
  product,
  isWishlisted,
  onSelectProduct,
  onToggleWishlist,
}) => {
  const lowestUnit = product.tiers[product.tiers.length - 1]?.unitPrice ?? product.tiers[0].unitPrice;
  const starterPackTotal = Math.round(product.tiers[0].unitPrice * product.tiers[0].minQty);

  return (
    <article className="group flex flex-col items-center text-center bg-white transition-transform duration-200 hover:-translate-y-1">
      {/* Square Product Image matching Screenshots #6 & #8 */}
      <div className="relative w-full aspect-square bg-white overflow-hidden border border-gray-100">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="block w-full h-full cursor-pointer"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {product.secondaryImageUrl && (
            <img
              src={product.secondaryImageUrl}
              alt={`${product.name} alternate view`}
              loading="lazy"
              decoding="async"
              className="hidden sm:block absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />
          )}
        </button>

        {product.badge && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-black text-white text-[9px] font-semibold uppercase tracking-wider">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
            isWishlisted
              ? 'bg-rose-500 border-rose-500 text-white opacity-100'
              : 'bg-white/95 border-gray-200 text-gray-500 hover:text-rose-500 opacity-95 sm:opacity-0 sm:group-hover:opacity-100'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Centered Product Title & Navy-Blue "From Rs." Price */}
      <div className="pt-2.5 px-1.5 flex-1 flex flex-col justify-between w-full space-y-1">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="text-[12px] sm:text-[13px] font-medium text-gray-800 hover:text-[#2B82C9] transition-colors leading-snug line-clamp-2 cursor-pointer"
        >
          {product.name} | {product.specDimensions}
        </button>

        <div className="pt-0.5">
          <div className="text-[13px] font-bold text-[#1E3A8A]">
            From Rs. {starterPackTotal.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-gray-400">
            Down to Rs. {lowestUnit.toFixed(2)} / unit
          </div>
        </div>
      </div>
    </article>
  );
};
