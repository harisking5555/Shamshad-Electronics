/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  INITIAL_DEMO_ORDERS,
  PRODUCTS,
} from './data/catalog';
import {
  ActiveView,
  CartItem,
  CustomerInquiry,
  Order,
  Product,
  ProductReview,
  ProductVariant,
  StoreSettings,
} from './types/store';
import { ADMIN_UID, auth } from './firebase/client';
import {
  bootstrapFirestoreIfEmpty,
  createOrderInFirestore,
  submitInquiryToFirestore,
  subscribeInquiries,
  subscribeOrders,
  subscribeProducts,
  subscribeStoreSettings,
} from './services/storeService';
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
import { AdminView } from './components/AdminView';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { BuyingGuideModal, GuideType } from './components/BuyingGuideModal';
import { WhatsAppIcon } from './components/SocialIcons';

const CART_STORAGE_KEY = 'shamshad_electronics_cart_v1';
const ORDERS_STORAGE_KEY = 'shamshad_electronics_orders_v1';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [storeBootstrapped, setStoreBootstrapped] = useState(false);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);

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

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeGuide, setActiveGuide] = useState<GuideType | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth listener
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  // Public real-time listeners (products & settings)
  useEffect(() => {
    let active = true;

    const unsubProducts = subscribeProducts(
      (remoteProducts) => {
        if (!active) return;
        if (remoteProducts.length > 0 || storeBootstrapped) {
          setProducts(remoteProducts);
        }
      },
      () => {
        // Keep local catalog fallback if rules/network unavailable
      }
    );

    const unsubSettings = subscribeStoreSettings(
      (remoteSettings) => {
        if (!active) return;
        if (remoteSettings) {
          setStoreBootstrapped(true);
          setSettings({
            ...DEFAULT_STORE_SETTINGS,
            ...remoteSettings,
            social: {
              ...DEFAULT_STORE_SETTINGS.social,
              ...(remoteSettings.social || {}),
            },
            bankTransferDetails: {
              ...DEFAULT_STORE_SETTINGS.bankTransferDetails,
              ...(remoteSettings.bankTransferDetails || {}),
            },
            walletDetails: {
              ...DEFAULT_STORE_SETTINGS.walletDetails,
              ...(remoteSettings.walletDetails || {}),
            },
          });
        }
      },
      () => {
        // Keep default settings if rules/network unavailable
      }
    );

    return () => {
      active = false;
      unsubProducts();
      unsubSettings();
    };
  }, [storeBootstrapped]);

  // Admin sign-in: bootstrap empty Firestore once + subscribe to orders & inquiries
  useEffect(() => {
    if (!user || user.uid !== ADMIN_UID) return;

    bootstrapFirestoreIfEmpty(PRODUCTS, DEFAULT_STORE_SETTINGS, INITIAL_DEMO_ORDERS).then(() => {
      setStoreBootstrapped(true);
    });

    const unsubOrders = subscribeOrders(
      (remoteOrders) => {
        if (remoteOrders.length > 0) {
          setOrders(remoteOrders);
        }
      },
      () => {
        // ignore listener errors
      }
    );

    const unsubInquiries = subscribeInquiries(
      (remoteInquiries) => {
        setInquiries(remoteInquiries);
      },
      () => {
        // ignore listener errors
      }
    );

    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, [user]);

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

  const handleAddReview = (productId: string, review: ProductReview) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, reviews: [review, ...p.reviews] } : p
      )
    );
    showToast('Thank you! Your review has been published.');
  };

  const handlePlaceOrder = async (order: Order) => {
    try {
      await createOrderInFirestore(order);
    } catch {
      // Graceful fallback if Firestore rules aren't published yet
    }
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    setCartItems([]);
    navigate({ type: 'order-confirmation', orderId: order.id });
    showToast(`Order ${order.id} placed successfully!`);
  };

  const handleSubmitInquiry = async (inquiry: CustomerInquiry) => {
    try {
      await submitInquiryToFirestore(inquiry);
    } catch {
      // Graceful fallback in local session if Firestore rules aren't published yet
    }
    setInquiries((prev) => [inquiry, ...prev]);
    showToast('Inquiry submitted! Our team will contact you shortly.');
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const renderView = () => {
    switch (activeView.type) {
      case 'home':
        return (
          <HomeView
            products={products}
            settings={settings}
            onNavigate={navigate}
            onAddToCart={(p) => handleAddToCart(p)}
            onOpenGuide={(guide) => setActiveGuide(guide)}
            onSubmitInquiry={handleSubmitInquiry}
          />
        );
      case 'catalog':
        return (
          <CatalogView
            products={products}
            initialCategory={activeView.categoryId}
            initialBrand={activeView.brand}
            initialQuery={activeView.query}
            onNavigate={navigate}
            onAddToCart={(p) => handleAddToCart(p)}
          />
        );
      case 'product': {
        const product =
          products.find((p) => p.id === activeView.productId) || products[0];
        if (!product) {
          return (
            <div className="max-w-[1280px] mx-auto px-4 py-12 text-center">
              <p className="text-sm text-[#4B5563] mb-4">No product selected.</p>
              <button
                type="button"
                onClick={() => navigate({ type: 'catalog' })}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0E4478] rounded-lg"
              >
                Browse Catalog
              </button>
            </div>
          );
        }
        const related = products
          .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
          .slice(0, 4);
        return (
          <ProductDetailView
            product={product}
            relatedProducts={related}
            settings={settings}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onAddReview={handleAddReview}
          />
        );
      }
      case 'checkout':
        return (
          <CheckoutView
            items={cartItems}
            settings={settings}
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
        return (
          <EmiPlansView
            products={products}
            settings={settings}
            onNavigate={navigate}
          />
        );
      case 'about':
        return <AboutPageView settings={settings} onNavigate={navigate} />;
      case 'contact':
        return (
          <ContactPageView
            settings={settings}
            onNavigate={navigate}
            onSubmitInquiry={handleSubmitInquiry}
          />
        );
      case 'admin':
        return (
          <AdminView
            user={user}
            authLoading={authLoading}
            products={products}
            settings={settings}
            orders={orders}
            inquiries={inquiries}
            onExitAdmin={() => navigate({ type: 'home' })}
            onShowToast={showToast}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F8] text-[#18212F] overflow-x-hidden">
      <Header
        activeView={activeView}
        settings={settings}
        cartCount={totalCartCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1">{renderView()}</main>

      <Footer settings={settings} onNavigate={navigate} />

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        freeDeliveryNote={settings.freeDeliveryNote}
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

      <BuyingGuideModal
        guideType={activeGuide}
        onClose={() => setActiveGuide(null)}
        onShopCategory={(categoryId) => navigate({ type: 'catalog', categoryId })}
      />

      {/* Compact Circular Fixed WhatsApp Button (Icon Only) */}
      <a
        href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
          `Assalam-o-Alaikum ${settings.name}, I would like to inquire about appliances.`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-12 h-12 rounded-full bg-[#0F7A48] hover:bg-[#0B5E37] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
      >
        <WhatsAppIcon className="w-6 h-6" />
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
