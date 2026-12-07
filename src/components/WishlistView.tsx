import React from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Product } from '../types';

interface WishlistViewProps {
  products: Product[];
  onGoHome: () => void;
  onGoBack: () => void;
  onSelectProduct: (p: Product) => void;
  onRemoveWishlist: (id: string) => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  products,
  onGoHome,
  onGoBack,
  onSelectProduct,
  onRemoveWishlist,
}) => {
  return (
    <div className="bg-white min-h-[60vh]">
      {/* Breadcrumb Bar */}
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
          <span className="font-semibold text-gray-800">wishlist</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <h1 className="text-center text-lg sm:text-xl font-bold text-gray-900 mb-8 lowercase">
          wishlist
        </h1>

        <div className="border-b border-gray-200">
          <div className="bg-[#F5F5F5] border-y border-gray-200 px-3 sm:px-4 py-2.5 grid grid-cols-12 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-800">
            <div className="col-span-7 sm:col-span-8">PRODUCT</div>
            <div className="col-span-5 sm:col-span-4 text-right sm:text-left">PRICE</div>
          </div>

          {products.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">
              Products weren&apos;t added to the wishlist.
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {products.map((p) => {
                const startPrice = Math.round(p.tiers[0].unitPrice * p.tiers[0].minQty);
                return (
                  <div
                    key={p.id}
                    className="px-3 sm:px-4 py-4 grid grid-cols-12 items-center gap-3 text-xs sm:text-sm"
                  >
                    <div className="col-span-12 sm:col-span-8 flex items-center gap-3 min-w-0">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-14 h-14 object-cover border border-gray-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="font-semibold text-gray-900 hover:text-[#2B82C9] text-left line-clamp-2 cursor-pointer"
                        >
                          {p.name}
                        </button>
                        <div className="text-[11px] text-gray-400 mt-0.5">{p.specDimensions}</div>
                      </div>
                    </div>

                    <div className="col-span-12 sm:col-span-4 flex items-center justify-between gap-2 pl-[68px] sm:pl-0">
                      <span className="font-bold text-[#1E3A8A]">
                        Rs. {startPrice.toLocaleString('en-IN')}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="px-3 py-1.5 bg-black hover:bg-[#2B82C9] text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          VIEW
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveWishlist(p.id)}
                          aria-label="Remove from wishlist"
                          className="p-1.5 text-gray-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
