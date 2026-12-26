import { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ShopTheFit } from './components/ShopTheFit';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { PRODUCTS, getProductById } from './data/catalog';
import { CartItem, Category, CompletedOrder, Product } from './types/store';

const CART_STORAGE_KEY = 'orsain_cart_v1';
const ORDERS_STORAGE_KEY = 'orsain_orders_v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<CompletedOrder[]>(() =>
    loadFromStorage<CompletedOrder[]>(ORDERS_STORAGE_KEY, [])
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (cat: Category, scrollToId?: string) => {
    setActiveCategory(cat);
    if (scrollToId) {
      window.requestAnimationFrame(() => scrollToElement(scrollToId));
    }
  };

  const handleAddToCart = (productId: string, size: string) => {
    const product = getProductById(productId);
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.size === size);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.size === size
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { productId, size, quantity: 1 }];
    });
    if (product) {
      setToastMessage(`Added ${product.name} (${size}) to bag`);
    }
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const handleCompleteOrder = (order: CompletedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleExchangeOrderSize = (
    orderId: string,
    productId: string,
    oldSize: string,
    newSize: string
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.orderId !== orderId) return order;
        return {
          ...order,
          items: order.items.map((item) =>
            item.productId === productId && item.size === oldSize
              ? { ...item, size: newSize, exchangedFrom: item.exchangedFrom || oldSize }
              : item
          ),
        };
      })
    );
  };

  const categoryTabs: { id: Category; label: string }[] = [
    { id: 'all', label: 'All Pieces' },
    { id: 'hoodies', label: 'Hoodies' },
    { id: 'denim', label: 'Denim' },
    { id: 'drops', label: 'Outerwear & Hardware' },
  ];

  const sectionTitle =
    activeCategory === 'hoodies'
      ? 'Heavyweight Hoodies'
      : activeCategory === 'denim'
      ? 'Raw Selvedge Denim'
      : activeCategory === 'drops'
      ? 'Outerwear & Hardware'
      : 'Latest Drop';

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#0A0A0B]">
      <Navbar
        activeCategory={activeCategory}
        cartCount={cartCount}
        onSelectCategory={handleSelectCategory}
        onGoLookbook={() => scrollToElement('lookbook')}
        onOpenCart={() => setCartOpen(true)}
        onGoHome={() => {
          setActiveCategory('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main>
        {/* 1. Full-screen Lookbook Hero */}
        <Hero onShopLatestDrop={() => handleSelectCategory('all', 'collection')} />

        {/* 2. High-Contrast Crisp White Featured Collection Grid */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="bg-white text-[#0A0A0B] py-20 sm:py-24 lg:py-28 scroll-mt-14"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            {/* Clean Editorial Header + Interactive Category Tabs */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-zinc-200">
              <div>
                <p className="text-xs font-medium tracking-[0.06em] text-zinc-500 mb-2">
                  Drop 04 <span aria-hidden="true">·</span> Hover or tap rotate icon for stitching close-up
                </p>
                <h2
                  id="collection-heading"
                  className="font-display font-bold text-[#0A0A0B] tracking-[-0.01em] leading-[0.98]"
                  style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)' }}
                >
                  {sectionTitle}
                </h2>
              </div>

              {/* Functional filter tabs */}
              <div
                role="tablist"
                aria-label="Filter collection by category"
                className="flex items-center gap-1 overflow-x-auto pb-1"
              >
                {categoryTabs.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-4 py-2 text-xs font-semibold tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#0A0A0B] text-white'
                          : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Column Uniform Product Flip Grid */}
            <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12 lg:gap-y-14">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenProduct={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Interactive Shop the Fit Lookbook */}
        <ShopTheFit
          onAddToCart={handleAddToCart}
          onOpenProduct={(p) => setSelectedProduct(p)}
        />
      </main>

      {/* 4. Minimal Matte-Black Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onGoLookbook={() => scrollToElement('lookbook')}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Full Flagship Product Detail Modal (Zoom, Fit Bars, Model Measurements, Sticky Add Bar) */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Bag, Fast Guest Checkout (UPI / Cards) & Instant Size Exchange Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        orders={orders}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
        onExchangeOrderSize={handleExchangeOrderSize}
      />

      {/* Subtle Add-to-Bag confirmation toast (only shown on user action) */}
      {toastMessage && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-4 bg-[#0A0A0B] text-white border border-white/15 px-5 py-3 text-xs font-medium shadow-xl max-w-[92vw]"
        >
          <span className="truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setSelectedProduct(null);
              setCartOpen(true);
            }}
            className="underline underline-offset-4 text-white hover:text-zinc-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}
