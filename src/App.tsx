import React, { useState, useMemo, useEffect } from 'react';
import { PRODUCTS } from './data/products';
import { Product, CartItem, StackSize, PageId } from './types';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { CheckoutModal } from './components/CheckoutModal';
import { StudioPortalModal } from './components/StudioPortalModal';
import { HomePage } from './components/pages/HomePage';
import { ShopAllPage } from './components/pages/ShopAllPage';
import { FullStacksPage } from './components/pages/FullStacksPage';
import { RbaGuidelinesPage } from './components/pages/RbaGuidelinesPage';
import { BulkStudioOrdersPage } from './components/pages/BulkStudioOrdersPage';
import { StudioPortalPage } from './components/pages/StudioPortalPage';
import { AboutPage } from './components/pages/AboutPage';
import { TermsPage } from './components/pages/TermsPage';
import { PrivacyPolicyPage } from './components/pages/PrivacyPolicyPage';
import { ContactPage } from './components/pages/ContactPage';
import { ProductDetailPage } from './components/pages/ProductDetailPage';
import { BlogPage } from './components/pages/BlogPage';
import { PAGE_ROUTES } from './components/Breadcrumbs';
import {
  RouteState,
  resolvePathToState,
  syncDocumentMeta,
} from './utils/router';
import { CheckCircle2, ArrowLeft, ShoppingBag } from 'lucide-react';

export default function App() {
  // Cart State persisted locally, starting empty for new visitors
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('aus_prop_cash_cart');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Ignore storage read errors
      }
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('aus_prop_cash_cart', JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  // Initialize route synchronously from window.location so direct links & refreshes render immediately
  const [routeState, setRouteState] = useState<RouteState>(() => {
    if (typeof window !== 'undefined') {
      return resolvePathToState(window.location.pathname);
    }
    return {
      page: 'home',
      productSlug: '',
      blogSlug: '',
      categorySlug: '',
      faqView: false,
      canonicalPath: '/',
    };
  });

  // UI Modal States
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isStudioPortalOpen, setIsStudioPortalOpen] = useState<boolean>(false);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currency, setCurrency] = useState<string>('AUD');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync browser Back/Forward navigation with client route state
  useEffect(() => {
    const syncWithLocation = () => {
      const nextRoute = resolvePathToState(window.location.pathname);
      setRouteState(nextRoute);
      setQuickViewProduct(null);
    };

    window.addEventListener('popstate', syncWithLocation);
    return () => window.removeEventListener('popstate', syncWithLocation);
  }, []);

  // Keep document title, meta description, and canonical link synced with active route
  useEffect(() => {
    syncDocumentMeta(routeState);
  }, [routeState]);

  // Toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Search Results filtering
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return PRODUCTS.filter((p) => {
      const matchName = p.name.toLowerCase().includes(q);
      const matchDenom = p.denomination.toLowerCase().includes(q);
      const matchDesc = p.shortDesc.toLowerCase().includes(q);
      const matchKeywords = p.seoKeywords.some((k) => k.toLowerCase().includes(q));
      return matchName || matchDenom || matchDesc || matchKeywords;
    });
  }, [searchQuery]);

  // Page Navigation Handler with clean URL pushState and history sync
  const handleNavigatePage = (page: PageId, slug?: string, hash?: string) => {
    let targetPath = PAGE_ROUTES[page] || `/${page}`;

    if (page === 'product' && slug) {
      targetPath = `/product/${slug}`;
    } else if (page === 'blog' && slug) {
      targetPath = `/blog/${slug}`;
    } else if (page === 'shop' && slug) {
      targetPath = `/shop/${slug}`;
    } else if (page === 'rba-guidelines' && slug === 'faq') {
      targetPath = '/faq';
    }

    const normalizedHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
    const targetFullUrl = `${targetPath}${normalizedHash}`;
    const currentFullUrl = `${window.location.pathname}${window.location.hash}`;

    if (currentFullUrl !== targetFullUrl) {
      window.history.pushState({ path: targetFullUrl }, '', targetFullUrl);
    }

    const nextRoute = resolvePathToState(targetPath);
    setRouteState(nextRoute);
    setQuickViewProduct(null);

    if (normalizedHash) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Currently viewed product for dedicated product page
  const selectedProduct = useMemo(() => {
    if (!routeState.productSlug) return null;
    return (
      PRODUCTS.find(
        (p) => p.slug === routeState.productSlug || p.id === routeState.productSlug
      ) || null
    );
  }, [routeState.productSlug]);

  // Cart Handlers
  const handleAddToCart = (
    product: Product,
    stackSize: StackSize,
    notesCount: number,
    pricePerUnit: number
  ) => {
    const existingIndex = cartItems.findIndex(
      (item) => item.product.id === product.id && item.stackSize === stackSize
    );

    if (existingIndex > -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += 1;
      setCartItems(updated);
    } else {
      const newItem: CartItem = {
        cartItemId: `${product.id}-${stackSize}-${Date.now()}`,
        product,
        stackSize,
        notesCount,
        pricePerUnit,
        quantity: 1,
      };
      setCartItems([...cartItems, newItem]);
    }

    showToast(`Added ${notesCount} x ${product.name} to Studio Cart!`);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleAddBulkToCart = (product: Product, quantity: number, pricePerUnit: number) => {
    const newItem: CartItem = {
      cartItemId: `bulk-${product.id}-${Date.now()}`,
      product,
      stackSize: '100',
      notesCount: 100,
      pricePerUnit,
      quantity,
    };
    setCartItems([...cartItems, newItem]);
    showToast(`Added ${quantity} Studio Bricks (${quantity * 100} notes) to Cart!`);
    setIsCartOpen(true);
  };

  // Navigate directly to unique product URL when selecting from search results
  const handleSelectProductFromSearch = (product: Product) => {
    handleNavigatePage('product', product.slug || product.id);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* 1. Announcement Utility Bar */}
      <AnnouncementBar
        onOpenSupportModal={() => handleNavigatePage('studio-portal')}
        currency={currency}
        onSelectCurrency={setCurrency}
      />

      {/* 2. Navigation Header with direct multi-page destination routes */}
      <Navbar
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAccount={() => handleNavigatePage('studio-portal')}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        onSelectProduct={handleSelectProductFromSearch}
        currentPage={routeState.page}
        onNavigatePage={handleNavigatePage}
      />

      {/* Main Multi-Page Content Switching */}
      <main className="flex-1">
        {routeState.page === 'home' && (
          <HomePage
            onNavigate={handleNavigatePage}
            onAddToCart={handleAddToCart}
            onQuickView={setQuickViewProduct}
          />
        )}

        {routeState.page === 'shop' && (
          <ShopAllPage
            onAddToCart={handleAddToCart}
            onQuickView={setQuickViewProduct}
            onNavigate={handleNavigatePage}
            initialFilter={routeState.categorySlug || null}
          />
        )}

        {routeState.page === 'full-stacks' && (
          <FullStacksPage
            onAddToCart={handleAddToCart}
            onQuickView={setQuickViewProduct}
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'rba-guidelines' && (
          <RbaGuidelinesPage
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'bulk-studio' && (
          <BulkStudioOrdersPage
            onNavigate={handleNavigatePage}
            onAddBulkToCart={handleAddBulkToCart}
          />
        )}

        {routeState.page === 'studio-portal' && (
          <StudioPortalPage
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'about' && (
          <AboutPage
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'terms' && (
          <TermsPage
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'privacy' && (
          <PrivacyPolicyPage
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'contact' && (
          <ContactPage
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onAddToCart={handleAddToCart}
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'blog' && (
          <BlogPage
            currentSlug={routeState.blogSlug}
            onNavigate={handleNavigatePage}
          />
        )}

        {routeState.page === 'not-found' && (
          <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
            <div className="text-6xl font-black font-mono text-amber-400">404</div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-mono">
              Page or Prop Banknote Not Found
            </h1>
            <p className="text-sm text-neutral-400 max-w-lg mx-auto">
              The URL you requested does not match an active catalog product or studio guide. Browse our full catalog or return home.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="/shop"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigatePage('shop');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-mono font-bold text-xs uppercase"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Browse All Prop Cash</span>
              </a>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigatePage('home');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-mono font-bold text-xs uppercase"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return Home</span>
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Footer with Page Links, Full RBA Disclaimer, Newsletter & Payment Icons */}
      <Footer
        onCityClick={(city) => {
          showToast(`Displaying local dispatch schedule for ${city}`);
          handleNavigatePage('home');
        }}
        onOpenCompliance={() => handleNavigatePage('rba-guidelines')}
        onNavigatePage={handleNavigatePage}
      />

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onStartCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onViewFullPage={(p) => handleNavigatePage('product', p.slug || p.id)}
      />

      {/* Interactive Australian Checkout Flow Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        onOrderSuccess={() => {
          setCartItems([]);
          showToast('Thank you! Order confirmed and warehouse dispatch scheduled.');
        }}
      />

      {/* Studio Portal Modal (Quick modal access from anywhere) */}
      <StudioPortalModal
        isOpen={isStudioPortalOpen}
        onClose={() => setIsStudioPortalOpen(false)}
      />

      {/* Floating Action Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-neutral-900 border-2 border-amber-500/80 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-mono font-bold">{toastMessage}</span>
        </div>
      )}

    </div>
  );
}

