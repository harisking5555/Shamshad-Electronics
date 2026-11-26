/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { INITIAL_DEMO_ORDERS, PRODUCTS, STORE_INFO } from './data/catalog';
import {
  ActiveView,
  CartItem,
  Order,
  Product,
  ProductReview,
  ProductVariant,
} from './types/store';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CheckoutView } from './components/CheckoutView';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { TrackOrderView } from './components/TrackOrderView';
import { EmiPlansView } from './components/EmiPlansView';
import { AboutPageView } from './components/AboutPageView';
import { ContactPageView } from './components/ContactPageView';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { CompareModal } from './components/CompareModal';
import { BuyingGuideModal, GuideType } from './components/BuyingGuideModal';
import { WhatsAppIcon } from './components/SocialIcons';

const CART_STORAGE_KEY = 'shamshad_electronics_cart_v1';
const ORDERS_STORAGE_KEY = 'shamshad_electronics_orders_v1';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_DEMO_ORDERS;
    } catch {
      return INITIAL_DEMO_ORDERS;
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [activeGuide, setActiveGuide] = useState<GuideType | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const navigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    product: Product,
    variant?: ProductVariant,
    quantity: number = 1
  ) => {
    const chosen = variant || product.variants[0];
    const variantId = chosen ? chosen.id : 'default';
    const variantLabel = chosen ? chosen.label : product.shortSubtitle;
    const sku = chosen ? chosen.sku : product.modelCode;
    const price = chosen ? chosen.price : product.price;
    const regularPrice = chosen ? chosen.regularPrice : product.regularPrice;

    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === variantId
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId,
          variantLabel,
          sku,
          title: product.title,
          brand: product.brand,
          image: product.image,
          price,
          regularPrice,
          quantity,
        },
      ];
    });

    showToast(`Added "${product.title}" to cart`);
    setCartOpen(true);
  };

  const handleBuyNow = (
    product: Product,
    variant: ProductVariant,
    quantity: number
  ) => {
    handleAddToCart(product, variant, quantity);
    setCartOpen(false);
    navigate({ type: 'checkout' });
  };

  const handleUpdateQuantity = (productId: string, variantId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        showToast('Maximum 3 appliances can be compared at once');
        return prev;
      }
      showToast('Added to comparison list');
      return [...prev, productId];
    });
  };

  const handleAddReview = (productId: string, review: ProductReview) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, reviews: [review, ...p.reviews] } : p
      )
    );
    showToast('Thank you! Your review has been published.');
  };

  const handlePlaceOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
    navigate({ type: 'order-confirmation', orderId: order.id });
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const comparedProducts = products.filter((p) => compareIds.includes(p.id));

  const renderView = () => {
    switch (activeView.type) {
      case 'home':
        return (
          <HomeView
            products={products}
            compareIds={compareIds}
            onNavigate={navigate}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleCompare={handleToggleCompare}
            onOpenGuide={(guide) => setActiveGuide(guide)}
          />
        );
      case 'catalog':
        return (
          <CatalogView
            products={products}
            initialCategory={activeView.categoryId}
            initialBrand={activeView.brand}
            initialQuery={activeView.query}
            compareIds={compareIds}
            onNavigate={navigate}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleCompare={handleToggleCompare}
          />
        );
      case 'product': {
        const product =
          products.find((p) => p.id === activeView.productId) || products[0];
        const related = products
          .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
          .slice(0, 4);
        return (
          <ProductDetailView
            product={product}
            relatedProducts={related}
            isCompared={compareIds.includes(product.id)}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onToggleCompare={handleToggleCompare}
            onAddReview={handleAddReview}
          />
        );
      }
      case 'checkout':
        return (
          <CheckoutView
            items={cartItems}
            onNavigate={navigate}
            onPlaceOrder={handlePlaceOrder}
          />
        );
      case 'order-confirmation': {
        const order = orders.find((o) => o.id === activeView.orderId) || orders[0];
        return <OrderConfirmationView order={order} onNavigate={navigate} />;
      }
      case 'track-order':
        return (
          <TrackOrderView
            orders={orders}
            initialOrderId={activeView.initialOrderId}
          />
        );
      case 'emi-plans':
        return <EmiPlansView products={products} onNavigate={navigate} />;
      case 'about':
        return <AboutPageView onNavigate={navigate} />;
      case 'contact':
        return <ContactPageView onNavigate={navigate} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F8] text-[#18212F] overflow-x-hidden">
      <Header
        activeView={activeView}
        cartCount={totalCartCount}
        compareCount={compareIds.length}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <main className="flex-1">{renderView()}</main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => navigate({ type: 'checkout' })}
        onBrowseCatalog={() => navigate({ type: 'catalog' })}
      />

      <SearchOverlay
        isOpen={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(productId) => navigate({ type: 'product', productId })}
        onSelectCategory={(categoryId) => navigate({ type: 'catalog', categoryId })}
        onSubmitSearch={(query) => navigate({ type: 'catalog', query })}
      />

      <CompareModal
        isOpen={compareOpen}
        products={comparedProducts}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onOpenProduct={(productId) => navigate({ type: 'product', productId })}
        onAddToCart={(p) => handleAddToCart(p)}
      />

      <BuyingGuideModal
        guideType={activeGuide}
        onClose={() => setActiveGuide(null)}
        onShopCategory={(categoryId) => navigate({ type: 'catalog', categoryId })}
      />

      {/* Fixed Floating WhatsApp Button (Icon + Text) */}
      <a
        href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
          'Assalam-o-Alaikum Shamshad Electronics, I would like to inquire about appliances.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-[#0F7A48] hover:bg-[#0B5E37] text-white text-xs sm:text-sm font-semibold shadow-lg transition-colors"
      >
        <WhatsAppIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
        <span>WhatsApp</span>
      </a>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 flex items-center gap-2 bg-[#092E54] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-lg shadow-xl"
        >
          <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
