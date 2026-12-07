import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUp, CheckCircle2, MessageCircle, X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CartPageView } from './components/CartPageView';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { ActiveRoute, HeaderNav } from './components/HeaderNav';
import { HomeView } from './components/HomeView';
import { OrdersView } from './components/OrdersView';
import { ProductView } from './components/ProductView';
import { StoreFooter } from './components/StoreFooter';
import { WishlistView } from './components/WishlistView';
import { POLICY_DOCS } from './data/storefrontConfig';
import { api } from './lib/api';
import { CartItem, OrderRecord, Product } from './types';

const CART_STORAGE_KEY = 'caseline_store_cart_v3';
const WISHLIST_STORAGE_KEY = 'caseline_store_wishlist_v3';

interface RouteLocationState {
  route: ActiveRoute;
  category: string;
  categoryLabel: string;
  search: string;
  productId: string | null;
}

const DEFAULT_ROUTE_STATE: RouteLocationState = {
  route: 'home',
  category: 'all',
  categoryLabel: 'ALL PACKAGING PRODUCTS',
  search: '',
  productId: null,
};

function buildHashFromRoute(state: RouteLocationState): string {
  if (state.route === 'home') return '#/';
  if (state.route === 'collection') {
    const qs = new URLSearchParams();
    if (state.category && state.category !== 'all') qs.set('cat', state.category);
    if (state.categoryLabel && state.categoryLabel !== 'ALL PACKAGING PRODUCTS') {
      qs.set('label', state.categoryLabel);
    }
    if (state.search.trim()) qs.set('q', state.search.trim());
    const s = qs.toString();
    return s ? `#/collection?${s}` : '#/collection';
  }
  if (state.route === 'product' && state.productId) {
    return `#/product/${encodeURIComponent(state.productId)}`;
  }
  if (
    state.route === 'wishlist' ||
    state.route === 'cart' ||
    state.route === 'checkout' ||
    state.route === 'orders'
  ) {
    return `#/${state.route}`;
  }
  return '#/';
}

function parseHashToRoute(rawHash: string): RouteLocationState {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { ...DEFAULT_ROUTE_STATE };

  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const head = (segs[0] || '').toLowerCase();

  if (head === 'collection') {
    const qs = new URLSearchParams(queryPart);
    return {
      route: 'collection',
      category: qs.get('cat') || 'all',
      categoryLabel: qs.get('label') || 'ALL PACKAGING PRODUCTS',
      search: qs.get('q') || '',
      productId: null,
    };
  }
  if (head === 'product' && segs[1]) {
    return {
      ...DEFAULT_ROUTE_STATE,
      route: 'product',
      productId: decodeURIComponent(segs[1]),
    };
  }
  if (head === 'wishlist' || head === 'cart' || head === 'checkout' || head === 'orders') {
    return {
      ...DEFAULT_ROUTE_STATE,
      route: head as ActiveRoute,
    };
  }
  return { ...DEFAULT_ROUTE_STATE };
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const initialRoute = useMemo(
    () => parseHashToRoute(typeof window !== 'undefined' ? window.location.hash : ''),
    []
  );

  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(initialRoute.route);
  const [activeCategory, setActiveCategory] = useState(initialRoute.category);
  const [activeCategoryLabel, setActiveCategoryLabel] = useState(initialRoute.categoryLabel);
  const [searchQuery, setSearchQuery] = useState(initialRoute.search);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialRoute.productId);
  const [selectedProductCache, setSelectedProductCache] = useState<Product | null>(null);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [highlightedOrderNumber, setHighlightedOrderNumber] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Floating Chat & Policy & Custom Request Modals
  const [chatOpen, setChatOpen] = useState(false);
  const [chatName, setChatName] = useState('');
  const [chatEmail, setChatEmail] = useState('');
  const [chatMsg, setChatMsg] = useState('');
  const [chatDoneCode, setChatDoneCode] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customType, setCustomType] = useState('Custom Printed Boxes');
  const [customSize, setCustomSize] = useState('');
  const [customQty, setCustomQty] = useState('250');
  const [customDoneCode, setCustomDoneCode] = useState('');
  const [customBusy, setCustomBusy] = useState(false);

  const [activePolicyKey, setActivePolicyKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage quota
    }
  }, [wishlistIds]);

  const applyRouteState = useCallback((next: RouteLocationState, scrollTop = false) => {
    setActiveRoute(next.route);
    setActiveCategory(next.category);
    setActiveCategoryLabel(next.categoryLabel);
    setSearchQuery(next.search);
    setSelectedProductId(next.productId);
    if (next.route !== 'product') {
      setSelectedProductCache(null);
    }
    setCartDrawerOpen(false);
    setCustomModalOpen(false);
    setActivePolicyKey(null);
    setChatOpen(false);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  // Initialize browser history state & bind popstate/hashchange so Back/Forward work natively
  useEffect(() => {
    const startState = parseHashToRoute(window.location.hash);
    const startHash = buildHashFromRoute(startState);
    if (!window.history.state || typeof window.history.state.inAppIdx !== 'number') {
      window.history.replaceState({ ...startState, inAppIdx: 0 }, '', startHash);
    }

    const handlePopOrHash = (e: PopStateEvent | HashChangeEvent) => {
      const isHashOnly = !(e instanceof PopStateEvent);
      const stateData =
        e instanceof PopStateEvent && e.state && typeof e.state.route === 'string'
          ? (e.state as RouteLocationState)
          : parseHashToRoute(window.location.hash);
      applyRouteState(stateData, isHashOnly);
    };

    window.addEventListener('popstate', handlePopOrHash);
    window.addEventListener('hashchange', handlePopOrHash);
    return () => {
      window.removeEventListener('popstate', handlePopOrHash);
      window.removeEventListener('hashchange', handlePopOrHash);
    };
  }, [applyRouteState]);

  const commitNavigation = useCallback(
    (next: RouteLocationState, mode: 'push' | 'replace' = 'push') => {
      const nextHash = buildHashFromRoute(next);
      const curIdx =
        typeof window.history.state?.inAppIdx === 'number' ? window.history.state.inAppIdx : 0;
      const isSameHash = window.location.hash === nextHash;

      if (mode === 'push' && !isSameHash) {
        window.history.pushState({ ...next, inAppIdx: curIdx + 1 }, '', nextHash);
      } else {
        window.history.replaceState({ ...next, inAppIdx: curIdx }, '', nextHash);
      }

      applyRouteState(next, mode === 'push');
    },
    [applyRouteState]
  );

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.listOrders();
      setOrders(res.orders || []);
    } catch {
      // keep fallback
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      try {
        const res = await api.getProducts();
        if (active && res.products?.length) setProducts(res.products);
      } catch {
        try {
          const snapRes = await fetch('/fallback-snapshot.json');
          if (snapRes.ok) {
            const snap = await snapRes.json();
            if (active && snap.products) setProducts(snap.products);
            if (active && snap.orders) setOrders(snap.orders);
          }
        } catch {
          // ignore
        }
      } finally {
        if (active) setLoading(false);
      }
      loadOrders();
    }
    init();
    return () => {
      active = false;
    };
  }, [loadOrders]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const selectedProduct = useMemo(() => {
    if (selectedProductId) {
      const matched = products.find((p) => p.id === selectedProductId);
      if (matched) return matched;
    }
    if (selectedProductCache && selectedProductCache.id === selectedProductId) {
      return selectedProductCache;
    }
    return null;
  }, [products, selectedProductId, selectedProductCache]);

  const navigateTo = useCallback(
    (route: ActiveRoute) => {
      commitNavigation({
        ...DEFAULT_ROUTE_STATE,
        route,
      });
    },
    [commitNavigation]
  );

  const handleGoBack = useCallback(() => {
    const inAppIdx =
      typeof window.history.state?.inAppIdx === 'number' ? window.history.state.inAppIdx : 0;
    if (inAppIdx > 0) {
      window.history.back();
    } else {
      navigateTo('home');
    }
  }, [navigateTo]);

  const handleSelectCategory = useCallback(
    (catId: string, label: string, search = '') => {
      commitNavigation({
        route: 'collection',
        category: catId,
        categoryLabel: label,
        search,
        productId: null,
      });
    },
    [commitNavigation]
  );

  const handleSearchSubmit = useCallback(
    (q: string) => {
      commitNavigation({
        route: 'collection',
        category: 'all',
        categoryLabel: q.trim() ? `SEARCH RESULTS: "${q.trim()}"` : 'ALL PACKAGING PRODUCTS',
        search: q,
        productId: null,
      });
    },
    [commitNavigation]
  );

  const handleInlineSearchChange = useCallback(
    (q: string) => {
      commitNavigation(
        {
          route: 'collection',
          category: activeCategory,
          categoryLabel: activeCategoryLabel,
          search: q,
          productId: null,
        },
        'replace'
      );
    },
    [commitNavigation, activeCategory, activeCategoryLabel]
  );

  const handleSelectProduct = useCallback(
    (product: Product) => {
      setSelectedProductCache(product);
      commitNavigation({
        ...DEFAULT_ROUTE_STATE,
        route: 'product',
        productId: product.id,
      });
    },
    [commitNavigation]
  );

  const handleAddToCart = (
    product: Product,
    quantity: number,
    variant?: string,
    openDrawer = true
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (it) => it.product.id === product.id && (it.selectedVariant || '') === (variant || '')
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, quantity, selectedVariant: variant }];
    });
    if (openDrawer) setCartDrawerOpen(true);
  };

  const handleUpdateQty = (
    productId: string,
    selectedVariant: string | undefined,
    qty: number
  ) => {
    setCart((prev) =>
      prev.map((it) =>
        it.product.id === productId && (it.selectedVariant || '') === (selectedVariant || '')
          ? { ...it, quantity: qty }
          : it
      )
    );
  };

  const handleRemoveItem = (productId: string, selectedVariant: string | undefined) => {
    setCart((prev) =>
      prev.filter(
        (it) =>
          !(it.product.id === productId && (it.selectedVariant || '') === (selectedVariant || ''))
      )
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory !== 'all' && p.categoryId !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.specMaterial.toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, searchQuery]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCat = products.filter(
      (p) => p.id !== selectedProduct.id && p.categoryId === selectedProduct.categoryId
    );
    const others = products.filter(
      (p) => p.id !== selectedProduct.id && p.categoryId !== selectedProduct.categoryId
    );
    return [...sameCat, ...others].slice(0, 8);
  }, [products, selectedProduct]);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChatBusy(true);
    try {
      const res = await api.submitContact({
        name: chatName,
        email: chatEmail,
        message: chatMsg,
      });
      setChatDoneCode(res.inquiry.inquiryCode);
    } catch {
      setChatDoneCode('SENT');
    } finally {
      setChatBusy(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomBusy(true);
    try {
      const res = await api.submitCustomRequest({
        name: customName,
        email: customEmail,
        phone: customPhone,
        category: customType,
        sizeDetails: customSize,
        quantity: Number(customQty) || 250,
      });
      setCustomDoneCode(res.request.requestCode);
    } catch {
      setCustomDoneCode('REQ-LOGGED');
    } finally {
      setCustomBusy(false);
    }
  };

  const activePolicy = activePolicyKey ? POLICY_DOCS[activePolicyKey] : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1E1E1E]">
      <HeaderNav
        cartCount={cart.length}
        wishlistCount={wishlistIds.length}
        searchQuery={searchQuery}
        activeRoute={activeRoute}
        activeCategoryLabel={activeCategoryLabel}
        onSearchSubmit={handleSearchSubmit}
        onSelectCategory={handleSelectCategory}
        onNavigateRoute={navigateTo}
        onOpenCartDrawer={() => setCartDrawerOpen(true)}
        onOpenCustomModal={() => setCustomModalOpen(true)}
      />

      <main className="flex-1">
        {loading ? (
          <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-16 text-center text-xs text-gray-400">
            Loading Caseline Packaging Store...
          </div>
        ) : activeRoute === 'home' ? (
          <HomeView
            products={products}
            wishlistIds={wishlistIds}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : activeRoute === 'collection' ? (
          <CatalogView
            products={filteredProducts}
            activeCategory={activeCategory}
            activeCategoryLabel={activeCategoryLabel}
            searchQuery={searchQuery}
            wishlistIds={wishlistIds}
            onGoHome={() => navigateTo('home')}
            onGoBack={handleGoBack}
            onSelectCategory={handleSelectCategory}
            onSearchChange={handleInlineSearchChange}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : activeRoute === 'product' && selectedProduct ? (
          <ProductView
            product={selectedProduct}
            relatedProducts={relatedProducts}
            wishlistIds={wishlistIds}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onGoHome={() => navigateTo('home')}
            onGoBack={handleGoBack}
            onBackToCollection={() =>
              handleSelectCategory(selectedProduct.categoryId, selectedProduct.categoryName)
            }
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onBuyNow={(p, q, v) => {
              handleAddToCart(p, q, v, false);
              navigateTo('checkout');
            }}
          />
        ) : activeRoute === 'wishlist' ? (
          <WishlistView
            products={wishlistedProducts}
            onGoHome={() => navigateTo('home')}
            onGoBack={handleGoBack}
            onSelectProduct={handleSelectProduct}
            onRemoveWishlist={handleToggleWishlist}
          />
        ) : activeRoute === 'cart' ? (
          <CartPageView
            items={cart}
            onGoHome={() => navigateTo('home')}
            onGoBack={handleGoBack}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onProceedToCheckout={() => navigateTo('checkout')}
            onContinueShopping={() => handleSelectCategory('all', 'ALL PACKAGING PRODUCTS')}
            onOpenPolicy={(k) => setActivePolicyKey(k)}
          />
        ) : activeRoute === 'checkout' ? (
          <CheckoutView
            items={cart}
            onGoHome={() => navigateTo('home')}
            onGoBack={handleGoBack}
            onBackToCart={() => navigateTo('cart')}
            onOrderCreated={(newOrder) => {
              setOrders((prev) => [
                newOrder,
                ...prev.filter((o) => o.orderNumber !== newOrder.orderNumber),
              ]);
              setHighlightedOrderNumber(newOrder.orderNumber);
            }}
            onClearCart={() => setCart([])}
            onViewOrders={(ordNum) => {
              setHighlightedOrderNumber(ordNum);
              navigateTo('orders');
            }}
          />
        ) : activeRoute === 'orders' ? (
          <OrdersView
            recentOrders={orders}
            highlightedOrderNumber={highlightedOrderNumber}
            onGoHome={() => navigateTo('home')}
            onGoBack={handleGoBack}
            onRefreshOrders={loadOrders}
            onOrderUpdated={(updated) => {
              setOrders((prev) =>
                prev.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
              );
            }}
          />
        ) : (
          <HomeView
            products={products}
            wishlistIds={wishlistIds}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        )}
      </main>

      <StoreFooter
        onOpenPolicy={(k) => setActivePolicyKey(k)}
        onNavigateRoute={navigateTo}
        onOpenChat={() => setChatOpen(true)}
      />

      {/* Right Slide-Over YOUR CART Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        items={cart}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToNext={() => navigateTo('cart')}
        onOpenPolicy={(k) => setActivePolicyKey(k)}
      />

      {/* Floating Bottom-Right Chat Widget (#1D9BF0) + Coral Scroll-to-Top (#EB6B56) */}
      {!cartDrawerOpen && (
        <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2 no-print">
          <button
            type="button"
            onClick={() => setChatOpen((v) => !v)}
            aria-label="Customer Chat"
            className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#1D9BF0] hover:bg-[#1684D1] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
              1
            </span>
          </button>

          {showScrollTop && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#EB6B56] hover:bg-[#D9533E] text-white shadow-md flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}
        </div>
      )}

      {/* Quick Support Chat Popup */}
      {chatOpen && (
        <div className="fixed bottom-16 sm:bottom-20 right-3 sm:right-5 z-50 w-80 max-w-[calc(100vw-1.5rem)] bg-white border border-gray-200 shadow-2xl rounded-xl overflow-hidden animate-modal-pop no-print">
          <div className="bg-[#1D9BF0] text-white px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold">Caseline Packaging Support</div>
              <div className="text-[10px] opacity-90">Mon–Sat · +91 22 4890 7400</div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="p-1 hover:bg-white/20 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4">
            {chatDoneCode ? (
              <div className="text-center py-4 space-y-2 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <div className="font-bold text-gray-900">Message Sent ({chatDoneCode})</div>
                <p className="text-gray-500">We will reply to {chatEmail} shortly.</p>
                <button
                  type="button"
                  onClick={() => {
                    setChatDoneCode('');
                    setChatMsg('');
                  }}
                  className="px-4 py-1.5 bg-black text-white text-[10px] font-bold uppercase cursor-pointer"
                >
                  New Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleChatSubmit} className="space-y-2.5 text-xs">
                <input
                  required
                  value={chatName}
                  onChange={(e) => setChatName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-[#1D9BF0]"
                />
                <input
                  required
                  type="email"
                  value={chatEmail}
                  onChange={(e) => setChatEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-[#1D9BF0]"
                />
                <textarea
                  required
                  rows={3}
                  value={chatMsg}
                  onChange={(e) => setChatMsg(e.target.value)}
                  placeholder="Ask about box sizes, bulk prices, or an order..."
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-[#1D9BF0]"
                />
                <button
                  type="submit"
                  disabled={chatBusy}
                  className="w-full py-2.5 bg-black hover:bg-[#1D9BF0] text-white font-bold uppercase tracking-wider text-[11px] cursor-pointer"
                >
                  {chatBusy ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Custom Print / Dimension Request Modal */}
      {customModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print"
          onClick={() => setCustomModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-gray-200 p-6 shadow-2xl space-y-4 animate-modal-pop"
          >
            <div className="flex justify-between items-center border-b border-gray-200 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                Custom Logo &amp; Size Quote
              </h3>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="p-1 text-gray-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {customDoneCode ? (
              <div className="py-6 text-center space-y-2 text-xs">
                <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
                <div className="font-bold text-gray-900">Request Logged ({customDoneCode})</div>
                <p className="text-gray-500">
                  Our custom printing team will contact you with a rate quote.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCustomDoneCode('');
                    setCustomModalOpen(false);
                  }}
                  className="px-5 py-2 bg-black text-white text-xs font-bold uppercase cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleCustomSubmit} className="space-y-3 text-xs">
                <input
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full px-3 py-2 border border-gray-300"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    required
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="Email *"
                    className="w-full px-3 py-2 border border-gray-300"
                  />
                  <input
                    required
                    type="tel"
                    value={customPhone}
                    onChange={(e) => setCustomPhone(e.target.value)}
                    placeholder="Phone *"
                    className="w-full px-3 py-2 border border-gray-300"
                  />
                </div>
                <select
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 bg-white"
                >
                  <option>Custom Printed Boxes</option>
                  <option>Logo Printed Courier Bags</option>
                  <option>Custom Printed Tapes</option>
                  <option>Unprinted Custom Size Boxes</option>
                </select>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    required
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="Size (e.g. 12x10x4 in) *"
                    className="w-full px-3 py-2 border border-gray-300"
                  />
                  <input
                    required
                    type="number"
                    min={50}
                    value={customQty}
                    onChange={(e) => setCustomQty(e.target.value)}
                    placeholder="Qty *"
                    className="w-full px-3 py-2 border border-gray-300"
                  />
                </div>
                <button
                  type="submit"
                  disabled={customBusy}
                  className="w-full py-2.5 bg-black hover:bg-[#2B82C9] text-white font-bold uppercase tracking-wider cursor-pointer"
                >
                  {customBusy ? 'Submitting...' : 'Submit Custom Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Policy Information Modal */}
      {activePolicy && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print"
          onClick={() => setActivePolicyKey(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-gray-200 p-6 shadow-2xl space-y-3 animate-modal-pop"
          >
            <div className="flex justify-between items-center border-b border-gray-200 pb-2.5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                {activePolicy.title}
              </h3>
              <button
                type="button"
                onClick={() => setActivePolicyKey(null)}
                className="p-1 text-gray-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm text-gray-600 leading-relaxed">
              {activePolicy.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setActivePolicyKey(null)}
                className="px-4 py-2 bg-black text-white text-xs font-bold uppercase cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
