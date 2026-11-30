import { useEffect, useMemo, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, CheckCircle2, Layers } from 'lucide-react';
import { api } from './lib/api';
import { BuyerAccount, Hub, ManifestItem, OrderMetrics, OrderRecord, Product } from './types';
import { getActiveTier } from './lib/format';
import { TopCommandBar } from './components/TopCommandBar';
import { CommandSearch } from './components/CommandSearch';
import { HeroWorkbench } from './components/HeroWorkbench';
import { CategorySpecGrid } from './components/CategorySpecGrid';
import { BulkCatalog } from './components/BulkCatalog';
import { ProductSpecModal } from './components/ProductSpecModal';
import { CompareModal } from './components/CompareModal';
import { IndustryPlaybooks } from './components/IndustryPlaybooks';
import { PalletPlanner } from './components/PalletPlanner';
import { AboutSection } from './components/AboutSection';
import { TransitNetwork } from './components/TransitNetwork';
import { CustomRfqStudio } from './components/CustomRfqStudio';
import { TrackingPortal } from './components/TrackingPortal';
import { ContactSection } from './components/ContactSection';
import { ManifestDrawer } from './components/ManifestDrawer';
import { BuyerAccountModal } from './components/BuyerAccountModal';
import { ArchitecturalFooter } from './components/ArchitecturalFooter';

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [orderMetrics, setOrderMetrics] = useState<OrderMetrics>({
    totalOrders: 0,
    totalRevenue: 0,
    totalUnitsOrdered: 0,
    activeDispatches: 0,
  });
  const [stats, setStats] = useState({
    totalUnitsShipped: 4820000,
    activeCorporateClients: 642,
    dispatchHubs: 4,
  });
  const [loading, setLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('catalog');

  const [searchOpen, setSearchOpen] = useState(false);
  const [manifestOpen, setManifestOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  const [selectedHubCode, setSelectedHubCode] = useState('BOM-HUB-01');
  const [trackingExternalQuery, setTrackingExternalQuery] = useState<string | undefined>(undefined);
  const [portalPreferredTab, setPortalPreferredTab] = useState<'ledger' | 'tracker'>('ledger');
  const [latestPurchasedOrder, setLatestPurchasedOrder] = useState<OrderRecord | null>(null);

  const [buyerAccount, setBuyerAccount] = useState<BuyerAccount | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // User Preferences (Persisted in localStorage)
  const [showGstIncluded, setShowGstIncluded] = useState<boolean>(() => {
    try {
      return localStorage.getItem('caseline_gst_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const s = localStorage.getItem('caseline_saved_ids');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const s = localStorage.getItem('caseline_recent_ids');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [manifest, setManifest] = useState<ManifestItem[]>(() => {
    try {
      const saved = localStorage.getItem('caseline_manifest');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('caseline_manifest', JSON.stringify(manifest));
    } catch {
      // ignore storage errors
    }
  }, [manifest]);

  useEffect(() => {
    try {
      localStorage.setItem('caseline_gst_mode', String(showGstIncluded));
    } catch {
      // ignore
    }
  }, [showGstIncluded]);

  useEffect(() => {
    try {
      localStorage.setItem('caseline_saved_ids', JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('caseline_recent_ids', JSON.stringify(recentIds));
    } catch {
      // ignore
    }
  }, [recentIds]);

  const refreshOrders = () => {
    api
      .listOrders()
      .then((res) => {
        setOrders(res.orders);
        if (res.metrics) setOrderMetrics(res.metrics);
      })
      .catch(() => {});
  };

  useEffect(() => {
    Promise.allSettled([api.getProducts(), api.getHubs(), api.listOrders()])
      .then(async ([prodRes, hubRes, ordRes]) => {
        let loadedProducts: Product[] = [];
        let loadedHubs: Hub[] = [];

        if (
          prodRes.status === 'fulfilled' &&
          Array.isArray(prodRes.value?.products) &&
          prodRes.value.products.length > 0
        ) {
          loadedProducts = prodRes.value.products;
          setProducts(loadedProducts);
          if (prodRes.value.stats) setStats(prodRes.value.stats);
        }

        if (
          hubRes.status === 'fulfilled' &&
          Array.isArray(hubRes.value?.hubs) &&
          hubRes.value.hubs.length > 0
        ) {
          loadedHubs = hubRes.value.hubs;
          setHubs(loadedHubs);
        }

        if (ordRes.status === 'fulfilled' && Array.isArray(ordRes.value?.orders)) {
          setOrders(ordRes.value.orders);
          if (ordRes.value.metrics) setOrderMetrics(ordRes.value.metrics);
        }

        if (loadedProducts.length === 0 || loadedHubs.length === 0) {
          try {
            const snapRes = await fetch('/fallback-snapshot.json');
            if (snapRes.ok) {
              const snap = await snapRes.json();
              if (loadedProducts.length === 0 && Array.isArray(snap.products)) {
                setProducts(snap.products);
                if (snap.stats) setStats(snap.stats);
              }
              if (loadedHubs.length === 0 && Array.isArray(snap.hubs)) {
                setHubs(snap.hubs);
              }
            }
          } catch {
            // ignore fallback fetch error
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.categoryId] = (map[p.categoryId] || 0) + 1;
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (activeCategory !== 'all' && p.categoryId !== activeCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.specMaterial.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, activeCategory, searchQuery]);

  const compareProducts = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const manifestTotals = useMemo(() => {
    let units = 0;
    let subtotal = 0;
    for (const item of manifest) {
      const tier = getActiveTier(item.product, item.quantity);
      units += item.quantity;
      subtotal += tier.unitPrice * item.quantity;
    }
    return { units, subtotal };
  }, [manifest]);

  const handleInspectProduct = (product: Product) => {
    setInspectedProduct(product);
    setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 5));
  };

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from Saved Favorites' : 'Saved SKU to Favorites');
      return next;
    });
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) {
        showToast('Compare matrix supports up to 3 SKUs at once');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleAddToManifest = (product: Product, quantity: number, selectedVariant?: string) => {
    setManifest((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && (i.selectedVariant || '') === (selectedVariant || '')
      );
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && (i.selectedVariant || '') === (selectedVariant || '')
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity, selectedVariant }];
    });
    const suffix = selectedVariant ? ` (${selectedVariant})` : '';
    showToast(`Staged ${quantity.toLocaleString('en-IN')} × ${product.sku}${suffix} in Manifest`);
  };

  const handleStageBundle = (bundle: Array<{ product: Product; quantity: number }>) => {
    setManifest((prev) => {
      let next = [...prev];
      for (const entry of bundle) {
        const idx = next.findIndex((i) => i.product.id === entry.product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + entry.quantity };
        } else {
          next.push(entry);
        }
      }
      return next;
    });
    showToast('Pallet replenishment kit staged in Dispatch Manifest');
  };

  const handleUpdateQty = (productId: string, newQty: number, selectedVariant?: string) => {
    setManifest((prev) =>
      prev.map((i) =>
        i.product.id === productId && (i.selectedVariant || '') === (selectedVariant || '')
          ? { ...i, quantity: newQty }
          : i
      )
    );
  };

  const handleRemoveItem = (productId: string, selectedVariant?: string) => {
    setManifest((prev) =>
      prev.filter(
        (i) => !(i.product.id === productId && (i.selectedVariant || '') === (selectedVariant || ''))
      )
    );
  };

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOrderCreated = (order: OrderRecord) => {
    setLatestPurchasedOrder(order);
    setTrackingExternalQuery(order.orderNumber);
    setPortalPreferredTab('ledger');
    refreshOrders();
    setStats((prev) => ({
      ...prev,
      totalUnitsShipped: prev.totalUnitsShipped + order.items.reduce((s, i) => s + i.quantity, 0),
      activeCorporateClients: prev.activeCorporateClients + 1,
    }));
    showToast(`Order ${order.orderNumber} saved in Backend Order Ledger`);
  };

  const handleOrderUpdated = (updated: OrderRecord) => {
    setOrders((prev) => prev.map((o) => (o.orderNumber === updated.orderNumber ? updated : o)));
    if (latestPurchasedOrder?.orderNumber === updated.orderNumber) {
      setLatestPurchasedOrder(updated);
    }
    refreshOrders();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F4F1EA] text-[#121316] overflow-x-clip">
        <TopCommandBar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenManifest={() => setManifestOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          manifestUnits={manifestTotals.units}
          manifestSubtotal={manifestTotals.subtotal}
          companyName={buyerAccount?.companyName}
          savedCount={savedIds.length}
          ordersCount={orders.length}
          showGstIncluded={showGstIncluded}
          onToggleGst={() => setShowGstIncluded((v) => !v)}
          onJumpToSaved={() => {
            setShowSavedOnly(true);
            setActiveCategory('all');
            handleNavigate('catalog');
          }}
        />

        <main className="flex-1">
          <HeroWorkbench
            stats={stats}
            showGstIncluded={showGstIncluded}
            onExploreCategory={(catId) => {
              setActiveCategory(catId);
              setShowSavedOnly(false);
              handleNavigate('catalog');
            }}
            onJumpToRfq={() => handleNavigate('rfq')}
          />

          <CategorySpecGrid
            activeCategory={activeCategory}
            onSelectCategory={(catId) => {
              setActiveCategory(catId);
              setShowSavedOnly(false);
              setActiveSection('catalog');
            }}
            counts={categoryCounts}
          />

          {loading ? (
            <div className="py-24 text-center space-y-3">
              <Layers className="w-8 h-8 mx-auto text-[#D94E28] animate-spin" />
              <p className="font-mono text-xs uppercase tracking-widest text-[#121316]/60">
                Loading Mill Inventory &amp; Tier Pricing...
              </p>
            </div>
          ) : (
            <>
              <BulkCatalog
                products={filteredProducts}
                allProducts={products}
                activeCategory={activeCategory}
                searchQuery={searchQuery}
                categoryCounts={categoryCounts}
                savedIds={savedIds}
                compareIds={compareIds}
                recentIds={recentIds}
                showSavedOnly={showSavedOnly}
                showGstIncluded={showGstIncluded}
                onSelectCategory={(catId) => {
                  setActiveCategory(catId);
                  setShowSavedOnly(false);
                }}
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setShowSavedOnly(false);
                }}
                onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
                onToggleGst={() => setShowGstIncluded((v) => !v)}
                onToggleSave={handleToggleSave}
                onToggleCompare={handleToggleCompare}
                onClearFilters={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setShowSavedOnly(false);
                }}
                onInspectProduct={handleInspectProduct}
                onAddToManifest={handleAddToManifest}
              />

              <IndustryPlaybooks
                products={products}
                showGstIncluded={showGstIncluded}
                onStageBundle={handleStageBundle}
              />

              <PalletPlanner products={products} onStageBundle={handleStageBundle} />

              <AboutSection onJumpToContact={() => handleNavigate('contact')} />

              <TransitNetwork
                hubs={hubs}
                selectedHubCode={selectedHubCode}
                onSelectHub={(code) => setSelectedHubCode(code)}
              />

              <CustomRfqStudio buyerAccount={buyerAccount} />

              <TrackingPortal
                externalQuery={trackingExternalQuery}
                preferredTab={portalPreferredTab}
                orders={orders}
                metrics={orderMetrics}
                latestPurchasedOrder={latestPurchasedOrder}
                onRefreshOrders={refreshOrders}
                onOrderUpdated={handleOrderUpdated}
              />

              <ContactSection buyerAccount={buyerAccount} />
            </>
          )}
        </main>

        <ArchitecturalFooter onNavigate={handleNavigate} />

        {/* Modals & Drawers */}
        <CommandSearch
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          products={products}
          onInspectProduct={handleInspectProduct}
          onQuickAdd={handleAddToManifest}
        />

        <ProductSpecModal
          product={inspectedProduct}
          showGstIncluded={showGstIncluded}
          isSaved={inspectedProduct ? savedIds.includes(inspectedProduct.id) : false}
          onToggleSave={handleToggleSave}
          onClose={() => setInspectedProduct(null)}
          onAddToManifest={handleAddToManifest}
        />

        <CompareModal
          compareProducts={compareProducts}
          showGstIncluded={showGstIncluded}
          onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onClearCompare={() => setCompareIds([])}
          onAddToManifest={handleAddToManifest}
        />

        <ManifestDrawer
          isOpen={manifestOpen}
          onClose={() => setManifestOpen(false)}
          items={manifest}
          hubs={hubs}
          selectedHubCode={selectedHubCode}
          buyerAccount={buyerAccount}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearManifest={() => setManifest([])}
          onOrderCreated={handleOrderCreated}
          onTrackOrder={(ordNum, view) => {
            setTrackingExternalQuery(ordNum);
            if (view) setPortalPreferredTab(view);
            handleNavigate('tracking');
          }}
        />

        <BuyerAccountModal
          isOpen={accountOpen}
          onClose={() => setAccountOpen(false)}
          account={buyerAccount}
          onAccountLoaded={(acc) => setBuyerAccount(acc)}
        />

        {/* Floating Toast (positioned above Compare Dock so floating bars never collide on mobile) */}
        <AnimatePresence>
          {toastMsg && !manifestOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.95 }}
              className={`fixed ${
                compareProducts.length > 0 ? 'bottom-20 sm:bottom-20' : 'bottom-4 sm:bottom-5'
              } left-3 right-16 sm:right-auto sm:left-5 z-40 bg-[#121316] text-white px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl shadow-2xl border border-white/15 flex items-center justify-between gap-2.5 text-xs font-medium no-print`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <span className="truncate">{toastMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setManifestOpen(true)}
                className="shrink-0 px-2.5 py-1 rounded bg-[#D94E28] text-white font-semibold cursor-pointer"
              >
                Manifest
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Scroll-to-Top Corner Control */}
        <AnimatePresence>
          {showScrollTop && !manifestOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 18, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.9 }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleNavigate('top')}
              aria-label="Scroll to top"
              className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#121316] hover:bg-[#D94E28] text-white border border-white/15 shadow-xl flex items-center justify-center transition-colors cursor-pointer no-print"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
