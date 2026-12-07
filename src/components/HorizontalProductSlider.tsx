import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types';
import { ProductCardClean } from './ProductCardClean';

interface HorizontalProductSliderProps {
  titleBlue?: string;
  titleDark: string;
  subtitle?: string;
  products: Product[];
  wishlistIds: string[];
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  autoSlideMs?: number;
}

function resolveVisibleCount(width: number): number {
  if (width >= 1024) return 5;
  if (width >= 640) return 3;
  return 2;
}

export const HorizontalProductSlider: React.FC<HorizontalProductSliderProps> = ({
  titleBlue,
  titleDark,
  subtitle,
  products,
  wishlistIds,
  onSelectProduct,
  onToggleWishlist,
  autoSlideMs = 3600,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    typeof window !== 'undefined' ? resolveVisibleCount(window.innerWidth) : 5
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => {
      setVisibleCount(resolveVisibleCount(window.innerWidth));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const maxIndex = Math.max(0, products.length - visibleCount);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  useEffect(() => {
    if (paused || maxIndex <= 0) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, autoSlideMs);
    return () => window.clearInterval(timer);
  }, [paused, maxIndex, autoSlideMs]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || maxIndex <= 0) {
      setPaused(false);
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const delta = startX - endX;
    if (Math.abs(delta) > 36) {
      if (delta > 0) handleNext();
      else handlePrev();
    }
    window.setTimeout(() => setPaused(false), 1200);
  };

  if (products.length === 0) return null;

  const translatePercent = (currentIndex * 100) / visibleCount;

  return (
    <section
      className="max-w-[1400px] mx-auto px-3 sm:px-6 py-8 sm:py-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Centered Header + Clean Slide Arrows */}
      <div className="relative mb-6">
        <div className="text-center px-10">
          <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900">
            {titleBlue && <span className="text-[#2B82C9]">{titleBlue} </span>}
            {titleDark}
          </h2>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>

        {maxIndex > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 absolute right-0 top-1/2 -translate-y-1/2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous ${titleDark}`}
              className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[#2B82C9] hover:text-[#2B82C9] text-gray-700 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next ${titleDark}`}
              className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[#2B82C9] hover:text-[#2B82C9] text-gray-700 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Sliding Viewport */}
      <div
        className="relative group/slider overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{ transform: `translate3d(-${translatePercent}%, 0, 0)` }}
        >
          {products.map((prod) => (
            <div
              key={prod.id}
              className="shrink-0 px-1.5 sm:px-2.5"
              style={{ width: `${100 / visibleCount}%` }}
            >
              <ProductCardClean
                product={prod}
                isWishlisted={wishlistIds.includes(prod.id)}
                onSelectProduct={onSelectProduct}
                onToggleWishlist={onToggleWishlist}
                eager
              />
            </div>
          ))}
        </div>

        {/* Mobile Floating Prev/Next Overlay Buttons Inside Image Band */}
        {maxIndex > 0 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Slide ${titleDark} left`}
              className="sm:hidden absolute left-1 top-[36%] -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/90 border border-gray-200 text-gray-800 shadow flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Slide ${titleDark} right`}
              className="sm:hidden absolute right-1 top-[36%] -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/90 border border-gray-200 text-gray-800 shadow flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Subtle Slide Position Dots */}
      {maxIndex > 0 && (
        <div className="flex items-center justify-center gap-1.5 mt-5">
          {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Show slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentIndex === idx ? 'w-5 bg-[#2B82C9]' : 'w-1.5 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
