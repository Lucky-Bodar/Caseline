import React, { useState } from 'react';
import { Award, Headphones, Quote, Star, Truck, X } from 'lucide-react';
import {
  BLOG_POSTS,
  BlogArticle,
  BOTTOM_CIRCLES,
  PROMO_FOUR_CARDS,
  TESTIMONIAL_PAGES,
  TOP_CIRCLES,
} from '../data/storefrontConfig';
import { Product } from '../types';
import { HorizontalProductSlider } from './HorizontalProductSlider';

interface HomeViewProps {
  products: Product[];
  wishlistIds: string[];
  onSelectCategory: (catId: string, label: string, search?: string) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  wishlistIds,
  onSelectCategory,
  onSelectProduct,
  onToggleWishlist,
}) => {
  const [testimonialPage, setTestimonialPage] = useState(0);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  // Curated 9 items for NEW ARRIVALS horizontal slider
  const newArrivalIds = [
    'csl-ctn-flat-1210',
    'stp-mlr-fz-1215',
    'csl-cst-bag-tape',
    'stp-mlr-doc-1014',
    'csl-pch-zip-68',
    'csl-pch-bopp-912',
    'stp-csh-hny-250',
    'csl-cst-designer-env',
    'csl-lbl-a4-4cut',
  ];
  const newArrivals = newArrivalIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  // Curated 9 items for BEST SELLERS horizontal slider
  const bestSellerIds = [
    'csl-csh-bubmailer',
    'stp-mlr-coex-1216',
    'stp-sec-tp-48',
    'csl-cst-paper-bag',
    'stp-ctn-5p-1612',
    'stp-ctn-d2c-1084',
    'stp-csh-bub-100',
    'stp-lbl-thrm-46',
    'stp-mlr-bio-1013',
  ];
  const bestSellers = bestSellerIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="bg-white">
      {/* 1. Top 8 Sky-Blue Circular Category Icons */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 pt-6 pb-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {TOP_CIRCLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.filterCategory, item.label, item.filterSearch)}
              className="group flex flex-col items-center text-center cursor-pointer"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full circle-sky-bg border border-[#DCEBF9] p-2.5 flex items-center justify-center overflow-hidden shadow-xs group-hover:scale-105 group-hover:shadow-md transition-all duration-200">
                <img
                  src={item.image}
                  alt={item.label}
                  loading="eager"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="mt-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-gray-900 group-hover:text-[#2B82C9] transition-colors leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. 4 Large Promotional Category Feature Cards */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROMO_FOUR_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectCategory(card.category, card.label, card.search)}
              className="group promo-sky-card rounded-xl overflow-hidden border border-[#DCE9F5] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer text-left"
            >
              <div className="relative h-48 sm:h-52 w-full overflow-hidden p-3">
                <div className="relative w-full h-full bg-white rounded-lg overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.label}
                    className={`w-full h-full ${
                      card.id === 'bubble' || card.id === 'marketplace'
                        ? 'object-contain p-1.5'
                        : 'object-cover'
                    } transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      card.secondaryImage ? 'group-hover:-translate-x-full' : 'group-hover:scale-105'
                    }`}
                  />
                  {card.secondaryImage && (
                    <img
                      src={card.secondaryImage}
                      alt={`${card.label} showcase`}
                      className={`absolute inset-0 w-full h-full ${
                        card.id === 'bubble' || card.id === 'marketplace'
                          ? 'object-contain p-1.5'
                          : 'object-cover'
                      } translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                    />
                  )}
                </div>
              </div>
              <div className="w-full bg-[#C3D1E4] group-hover:bg-[#B2C5DF] transition-colors py-2.5 px-3 text-center text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-900">
                {card.label}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Bottom 8 Sky-Blue Circular Category Icons */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 py-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {BOTTOM_CIRCLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.filterCategory, item.label, item.filterSearch)}
              className="group flex flex-col items-center text-center cursor-pointer"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full circle-sky-bg border border-[#DCEBF9] p-2.5 flex items-center justify-center overflow-hidden shadow-xs group-hover:scale-105 group-hover:shadow-md transition-all duration-200">
                <img
                  src={item.image}
                  alt={item.label}
                  loading="lazy"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="mt-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-gray-900 group-hover:text-[#2B82C9] transition-colors leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. NEW ARRIVALS (Interactive Horizontal Sliding Shelf) */}
      <HorizontalProductSlider
        titleBlue="NEW"
        titleDark="ARRIVALS"
        products={newArrivals}
        wishlistIds={wishlistIds}
        onSelectProduct={onSelectProduct}
        onToggleWishlist={onToggleWishlist}
        autoSlideMs={3800}
      />

      {/* 5. BEST SELLERS (Interactive Horizontal Sliding Shelf) */}
      <HorizontalProductSlider
        titleBlue="BEST"
        titleDark="SELLERS"
        subtitle="Shop our best seller products"
        products={bestSellers}
        wishlistIds={wishlistIds}
        onSelectProduct={onSelectProduct}
        onToggleWishlist={onToggleWishlist}
        autoSlideMs={4200}
      />

      {/* 6. AFFORDABLE CHOICES (3-Panel Promo Strip matching Screenshot #8 bottom) */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 py-8 sm:py-10">
        <h2 className="text-center text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900 mb-6">
          AFFORDABLE <span className="text-[#2B82C9]">CHOICES</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Left Wide Card: BUY IN BULK */}
          <button
            type="button"
            onClick={() => onSelectCategory('boxes', 'BULK PACKAGING SUPPLIES')}
            className="lg:col-span-6 relative rounded-xl overflow-hidden bg-gradient-to-r from-[#CFE2F3] to-[#F3EDE2] border border-gray-200 min-h-[210px] sm:min-h-[240px] flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-7 text-center sm:text-left group cursor-pointer"
          >
            <div className="relative z-10 w-full sm:w-auto sm:max-w-[230px] bg-white/90 sm:backdrop-blur-xs border border-white rounded-xl p-4 sm:p-5 shadow-sm">
              <div className="font-extrabold text-xl sm:text-2xl text-[#2B82C9] leading-tight">
                BUY IN BULK
              </div>
              <p className="text-xs sm:text-sm font-semibold text-gray-800 mt-1">
                and save big on wholesale rates
              </p>
            </div>
            <img
              src="/images/plain-boxes-stack.jpg"
              alt="Bulk Boxes"
              loading="lazy"
              className="w-36 sm:w-52 h-36 sm:h-44 object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300 shrink-0"
            />
          </button>

          {/* Middle Card: ECO-FRIENDLY PACKAGING */}
          <button
            type="button"
            onClick={() => onSelectCategory('custom', 'ECO-FRIENDLY PACKAGING', 'Kraft')}
            className="lg:col-span-3 rounded-xl overflow-hidden promo-sky-card border border-[#DCE9F5] p-4 flex flex-col justify-between text-center group cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-left">
                <div className="text-sm sm:text-base font-bold text-[#2B82C9]">Up To 10% Off</div>
                <div className="text-[11px] text-gray-500">Paper &amp; Honeycomb</div>
              </div>
              <img
                src="/images/eco-honeycomb-kit.jpg"
                alt="Eco Paper Bags"
                loading="lazy"
                className="w-24 h-24 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="mt-4 pt-3 border-t border-[#C8DAEC]">
              <div className="text-xs font-bold uppercase tracking-wide text-gray-900">
                ECO-FRIENDLY PACKAGING
              </div>
              <div className="text-[10px] text-gray-600 mt-0.5">100% RECYCLABLE</div>
            </div>
          </button>

          {/* Right Card: CUSTOMIZED PACKAGING */}
          <button
            type="button"
            onClick={() => onSelectCategory('custom', 'CUSTOMIZED PACKAGING MATERIAL')}
            className="lg:col-span-3 rounded-xl overflow-hidden promo-sky-card border border-[#DCE9F5] p-4 flex flex-col justify-between text-center group cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-left">
                <div className="text-sm sm:text-base font-bold text-[#2B82C9]">Up To 10% Off</div>
                <div className="text-[11px] text-gray-500">Custom Boxes &amp; Tapes</div>
              </div>
              <img
                src="/images/custom-tapes.jpg"
                alt="Custom Tapes"
                loading="lazy"
                className="w-24 h-24 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="mt-4 pt-3 border-t border-[#C8DAEC]">
              <div className="text-xs font-bold uppercase tracking-wide text-gray-900">
                CUSTOMIZED PACKAGING MATERIAL
              </div>
              <div className="text-[10px] text-gray-600 mt-0.5">LOGO PRINT AVAILABLE</div>
            </div>
          </button>
        </div>
      </section>

      {/* 7. Wide "ECOMMERCE PACKAGING MATERIAL" Banner (Screenshot #5 Top) */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 py-4">
        <div className="bg-[#FAFAFA] border border-gray-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="hidden md:block md:col-span-3 h-52 overflow-hidden">
            <img
              src="/images/carton-d2c.jpg"
              alt="Sturdy Boxes"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-6 py-10 px-5 text-center space-y-3">
            <h2 className="text-lg sm:text-2xl font-bold uppercase tracking-wide text-[#2B82C9] leading-tight">
              ECOMMERCE PACKAGING MATERIAL
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
              Top Quality Packaging is now possible with sturdy, convenient &amp; secure boxes.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onSelectCategory('all', 'ALL PACKAGING PRODUCTS')}
                className="px-6 py-2.5 bg-black hover:bg-[#2B82C9] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                SHOP COLLECTION
              </button>
            </div>
          </div>
          <div className="hidden md:block md:col-span-3 h-52 overflow-hidden">
            <img
              src="/images/kraft-bubble-mailer.jpg"
              alt="Bubble Padded Envelopes"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 8. "WHAT ARE PEOPLE SAYING" Testimonials (Screenshot #5 Middle) */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 py-12 text-center relative">
        <div className="relative inline-block mb-8">
          <Quote className="w-12 h-12 sm:w-14 sm:h-14 text-[#DCEFF9] absolute -top-7 left-1/2 -translate-x-1/2 sm:translate-x-0 sm:-left-12 sm:-top-5 pointer-events-none opacity-80" />
          <h2 className="relative z-10 text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900">
            WHAT ARE <span className="text-[#2B82C9]">PEOPLE</span> SAYING
          </h2>
        </div>

        <div key={testimonialPage} className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-card-slide">
          {TESTIMONIAL_PAGES[testimonialPage].map((review) => (
            <div key={review.author} className="space-y-3 px-4">
              <p className="text-xs sm:text-sm italic text-gray-600 leading-relaxed min-h-[40px]">
                {review.quote}
              </p>
              <div className="flex items-center justify-center gap-0.5 text-[#E5A93B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <div className="text-xs font-bold uppercase tracking-wide text-gray-900">
                {review.author}
              </div>
            </div>
          ))}
        </div>

        {/* Dot Pagination */}
        <div className="flex items-center justify-center gap-2 mt-7">
          {TESTIMONIAL_PAGES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setTestimonialPage(idx)}
              aria-label={`Testimonials page ${idx + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                testimonialPage === idx ? 'bg-gray-600' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 9. "FRESH FROM OUR BLOG" (Light Blue Band #DCE7F6 — Screenshot #4 Top) */}
      <section className="bg-[#DCE7F6] py-12 border-t border-[#CBD9EC]">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-gray-900">
              FRESH FROM <span className="text-[#2B82C9]">OUR BLOG</span>
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              Some Insights For Ecommerce Packaging !
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_POSTS.map((post) => (
              <article key={post.id} className="flex flex-col items-center text-center group">
                <div className="w-full h-48 bg-white overflow-hidden rounded-sm shadow-xs">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="mt-4 text-xs sm:text-sm font-bold text-gray-900 leading-snug max-w-sm">
                  {post.title}
                </h3>
                <div className="text-[11px] text-gray-500 mt-1">
                  {post.date} &nbsp; {post.author}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArticle(post)}
                  className="mt-3 px-4 py-1.5 bg-black hover:bg-[#2B82C9] text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  READ MORE
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Black 3-Column Trust Strip (Screenshot #4 Middle) */}
      <section className="bg-[#0B0C0E] text-white py-5 border-y border-gray-800">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Truck className="w-7 h-7 text-gray-200 shrink-0 stroke-[1.5]" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">FREE SHIPPING</div>
              <div className="text-[11px] text-gray-400">Free Shipping On ALL Orders</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <Award className="w-7 h-7 text-gray-200 shrink-0 stroke-[1.5]" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">Top Rated Supply</div>
              <div className="text-[11px] text-gray-400">Trusted Packaging Brand Across India</div>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-3">
            <Headphones className="w-7 h-7 text-gray-200 shrink-0 stroke-[1.5]" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">CALL (10AM–6PM)</div>
              <div className="text-[11px] text-gray-400">+91 22 4890 7400</div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Blog Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden animate-modal-pop max-h-[90vh] overflow-y-auto"
          >
            <div className="relative h-52 bg-gray-100">
              <img
                src={activeArticle.image}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white text-gray-800 flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-left">
              <div className="text-[11px] text-gray-500">
                {activeArticle.date} · {activeArticle.author}
              </div>
              <h3 className="text-lg font-bold text-gray-900">{activeArticle.title}</h3>
              <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
                {activeArticle.body.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
