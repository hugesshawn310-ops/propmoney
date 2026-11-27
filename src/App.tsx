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
import { CheckCircle2 } from 'lucide-react';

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

  // Page Routing State: each header menu leads to its own dedicated page
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [activeProductSlug, setActiveProductSlug] = useState<string>('');
  const [activeBlogSlug, setActiveBlogSlug] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('');

  // UI Modal States
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isStudioPortalOpen, setIsStudioPortalOpen] = useState<boolean>(false);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currency, setCurrency] = useState<string>('AUD');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // URL Path to State Resolver
  const resolvePathToState = (pathname: string) => {
    const clean = pathname.split('?')[0].replace(/\/+$/, '') || '/';
    if (clean === '/') return { page: 'home' as PageId };
    if (clean === '/shop') return { page: 'shop' as PageId };
    if (clean.startsWith('/shop/')) {
      const cat = clean.replace('/shop/', '');
      return { page: 'shop' as PageId, category: cat };
    }
    if (clean.startsWith('/product/')) {
      const pSlug = clean.replace('/product/', '');
      return { page: 'product' as PageId, productSlug: pSlug };
    }
    if (clean === '/blog') return { page: 'blog' as PageId };
    if (clean.startsWith('/blog/')) {
      const bSlug = clean.replace('/blog/', '');
      return { page: 'blog' as PageId, blogSlug: bSlug };
    }
    if (clean === '/faq') return { page: 'rba-guidelines' as PageId };
    if (clean === '/about') return { page: 'about' as PageId };
    if (clean === '/terms') return { page: 'terms' as PageId };
    if (clean === '/privacy') return { page: 'privacy' as PageId };
    if (clean === '/contact') return { page: 'contact' as PageId };
    if (clean === '/full-stacks') return { page: 'full-stacks' as PageId };
    if (clean === '/rba-guidelines') return { page: 'rba-guidelines' as PageId };
    if (clean === '/bulk-studio') return { page: 'bulk-studio' as PageId };
    if (clean === '/studio-portal') return { page: 'studio-portal' as PageId };
    return { page: 'home' as PageId };
  };

  // Sync client state with browser URL & history
  useEffect(() => {
    const syncWithLocation = () => {
      const parsed = resolvePathToState(window.location.pathname);
      setCurrentPage(parsed.page);
      if (parsed.productSlug) setActiveProductSlug(parsed.productSlug);
      if (parsed.blogSlug) setActiveBlogSlug(parsed.blogSlug);
      if (parsed.category) setActiveCategory(parsed.category);
    };

    syncWithLocation();
    window.addEventListener('popstate', syncWithLocation);
    return () => window.removeEventListener('popstate', syncWithLocation);
  }, []);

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

  // Page Navigation Handler with clean URL pushState
  const handleNavigatePage = (page: PageId, slug?: string) => {
    let targetPath = PAGE_ROUTES[page] || `/${page}`;
    if (page === 'product' && slug) {
      targetPath = `/product/${slug}`;
      setActiveProductSlug(slug);
    } else if (page === 'blog' && slug) {
      targetPath = `/blog/${slug}`;
      setActiveBlogSlug(slug);
    } else if (page === 'shop' && slug) {
      targetPath = `/shop/${slug}`;
      setActiveCategory(slug);
    }

    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }

    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Currently viewed product for dedicated product page
  const selectedProduct = useMemo(() => {
    if (activeProductSlug) {
      return PRODUCTS.find((p) => p.slug === activeProductSlug) || PRODUCTS[0];
    }
    return PRODUCTS[0];
  }, [activeProductSlug]);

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

  const handleSelectProductFromSearch = (product: Product) => {
    setQuickViewProduct(product);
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
        currentPage={currentPage}
        onNavigatePage={handleNavigatePage}
      />

      {/* Main Multi-Page Content Switching */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigatePage}
            onAddToCart={handleAddToCart}
            onQuickView={setQuickViewProduct}
            onAddBulkToCart={handleAddBulkToCart}
          />
        )}

        {currentPage === 'shop' && (
          <ShopAllPage
            onAddToCart={handleAddToCart}
            onQuickView={setQuickViewProduct}
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'full-stacks' && (
          <FullStacksPage
            onAddToCart={handleAddToCart}
            onQuickView={setQuickViewProduct}
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'rba-guidelines' && (
          <RbaGuidelinesPage
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'bulk-studio' && (
          <BulkStudioOrdersPage
            onNavigate={handleNavigatePage}
            onAddBulkToCart={handleAddBulkToCart}
          />
        )}

        {currentPage === 'studio-portal' && (
          <StudioPortalPage
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'terms' && (
          <TermsPage
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'privacy' && (
          <PrivacyPolicyPage
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onAddToCart={handleAddToCart}
            onNavigate={handleNavigatePage}
          />
        )}

        {currentPage === 'blog' && (
          <BlogPage
            currentSlug={activeBlogSlug}
            onNavigate={handleNavigatePage}
          />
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

