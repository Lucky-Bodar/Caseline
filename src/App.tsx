import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUp, CheckCircle2 } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CustomAndHelpSection } from './components/CustomAndHelpSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OrdersSection } from './components/OrdersSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ShopSection } from './components/ShopSection';
import { api } from './lib/api';
import { CartItem, OrderRecord, Product } from './types';

const CART_STORAGE_KEY = 'caseline_simple_cart_v1';
const SAVED_STORAGE_KEY = 'caseline_saved_ids_v1';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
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

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [highlightedOrderNumber, setHighlightedOrderNumber] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.listOrders();
      setOrders(res.orders || []);
    } catch {
      // ignore if offline
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadStore() {
      setLoading(true);
      try {
        const res = await api.getProducts();
        if (active && res.products?.length) {
          setProducts(res.products);
        }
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
    loadStore();
    return () => {
      active = false;
    };
  }, [loadOrders]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }, []);

  const handleNavigate = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddToCart = (product: Product, quantity: number, variant?: string) => {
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
    showToast(`Added ${quantity} × ${product.name} to cart`);
  };

  const handleUpdateQty = (productId: string, selectedVariant: string | undefined, qty: number) => {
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
        (it) => !(it.product.id === productId && (it.selectedVariant || '') === (selectedVariant || ''))
      )
    );
  };

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const p of products) {
      counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (onlySaved && !savedIds.includes(p.id)) return false;
      if (!onlySaved && activeCategory !== 'all' && p.categoryId !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });
  }, [products, onlySaved, savedIds, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        cartCount={cart.length}
        savedCount={savedIds.length}
        searchQuery={searchQuery}
        onlySaved={onlySaved}
        onSearchChange={setSearchQuery}
        onToggleSaved={() => setOnlySaved((v) => !v)}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        <HeroSection onSelectCategory={setActiveCategory} onNavigate={handleNavigate} />

        <ShopSection
          products={filteredProducts}
          loading={loading}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          onlySaved={onlySaved}
          savedIds={savedIds}
          categoryCounts={categoryCounts}
          onSelectCategory={setActiveCategory}
          onSearchChange={setSearchQuery}
          onToggleSavedFilter={() => setOnlySaved((v) => !v)}
          onToggleSaveProduct={handleToggleSave}
          onAddToCart={handleAddToCart}
          onInspectProduct={setSelectedProduct}
        />

        <OrdersSection
          recentOrders={orders}
          highlightedOrderNumber={highlightedOrderNumber}
          onRefreshOrders={loadOrders}
          onOrderUpdated={(updated) => {
            setOrders((prev) =>
              prev.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
            );
          }}
        />

        <CustomAndHelpSection />
      </main>

      <Footer onNavigate={handleNavigate} />

      <ProductDetailModal
        product={selectedProduct}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleSave={handleToggleSave}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onOrderCreated={(newOrder) => {
          setOrders((prev) => [newOrder, ...prev.filter((o) => o.orderNumber !== newOrder.orderNumber)]);
          setHighlightedOrderNumber(newOrder.orderNumber);
        }}
        onViewOrder={(orderNum) => {
          setHighlightedOrderNumber(orderNum);
          handleNavigate('orders');
        }}
      />

      {/* Simple Toast Feedback */}
      {toastMsg && !cartOpen && (
        <div
          className={`fixed bottom-3 sm:bottom-5 left-3 ${
            showScrollTop ? 'right-15' : 'right-3'
          } sm:right-auto sm:left-5 z-40 bg-slate-900 text-white px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl shadow-xl border border-slate-700 flex items-center justify-between gap-2.5 text-xs sm:text-sm font-medium animate-toast-up no-print`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="shrink-0 px-3 py-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            View Cart
          </button>
        </div>
      )}

      {/* Compact Scroll to Top Button */}
      {showScrollTop && !cartOpen && (
        <button
          type="button"
          onClick={() => handleNavigate('top')}
          aria-label="Scroll to top"
          className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 w-10 h-10 rounded-xl bg-slate-900 hover:bg-[#2563EB] active:scale-95 text-white shadow-lg flex items-center justify-center transition-all cursor-pointer no-print animate-toast-up"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
