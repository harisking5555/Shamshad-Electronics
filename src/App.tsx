/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { CheckCircle2 } from 'lucide-react';
import {
  BRAND_LIST,
  CATEGORIES,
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
import { parseLocationToView, viewToPath } from './utils/routing';
import { applyPageSeo, initGA4, trackGaEvent, trackGaPageView } from './utils/seo';
import { warmImageCache } from './utils/imagePreloader';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CheckoutView } from './components/CheckoutView';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { BrandsView } from './components/BrandsView';
import { EmiPlansView } from './components/EmiPlansView';
import { AboutPageView } from './components/AboutPageView';
import { ContactPageView } from './components/ContactPageView';
import { AdminView } from './components/AdminView';
import { NotFoundView } from './components/NotFoundView';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { BuyingGuideModal, GuideType } from './components/BuyingGuideModal';
import { WhatsAppIcon } from './components/SocialIcons';

const CART_STORAGE_KEY = 'shamshad_electronics_cart_v1';
const ORDERS_STORAGE_KEY = 'shamshad_electronics_orders_v1';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window === 'undefined') return { type: 'home' };
    const parsed = parseLocationToView(window.location.pathname, window.location.search, PRODUCTS);
    if (parsed.redirectPath) {
      window.history.replaceState(null, '', parsed.redirectPath);
    }
    return parsed.view;
  });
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
            seo: {
              ...(DEFAULT_STORE_SETTINGS.seo || {
                ga4MeasurementId: 'G-RJ87NEWC3Q',
                googleSiteVerification: '',
                canonicalBaseUrl: 'https://shamshadelectronics.store',
                defaultKeywords: '',
              }),
              ...(remoteSettings.seo || {}),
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

  // Sync browser Back / Forward buttons with clean SEO URLs
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseLocationToView(
        window.location.pathname,
        window.location.search,
        products
      );
      if (parsed.redirectPath) {
        window.history.replaceState(null, '', parsed.redirectPath);
      }
      setActiveView(parsed.view);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products]);

  // Re-resolve direct /product/:slug URLs once live Firestore catalog arrives
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.toLowerCase().startsWith('/product/')) {
      const parsed = parseLocationToView(
        window.location.pathname,
        window.location.search,
        products
      );
      if (parsed.redirectPath) {
        window.history.replaceState(null, '', parsed.redirectPath);
      }
      if (parsed.view.type === 'product') {
        setActiveView(parsed.view);
      }
    }
  }, [products]);

  // Apply dynamic per-page SEO metadata, Schema.org JSON-LD & GA4 tracking
  useEffect(() => {
    const seoMeta = applyPageSeo(activeView, products, settings);
    const gaId = settings.seo?.ga4MeasurementId;
    initGA4(gaId);
    trackGaPageView(gaId, seoMeta.path, seoMeta.title);

    if (activeView.type === 'product') {
      const p = products.find(
        (item) => item.id === activeView.productId || item.slug === activeView.productId
      );
      if (p) {
        trackGaEvent(gaId, 'view_item', {
          currency: 'PKR',
          value: p.price,
          items: [
            {
              item_id: p.id,
              item_name: p.title,
              item_brand: p.brand,
              item_category: p.categoryName,
              price: p.price,
            },
          ],
        });
      }
    } else if (activeView.type === 'catalog' && activeView.query) {
      trackGaEvent(gaId, 'search', { search_term: activeView.query });
    }
  }, [activeView, products, settings]);

  // Preload secondary hero, category, product & all 40 brand logo images immediately after initial paint
  useEffect(() => {
    const urls: string[] = [
      settings.logoUrl,
      settings.heroImage,
      ...settings.heroSlides.map((s) => s.image),
      ...CATEGORIES.map((c) => c.image),
      ...products.flatMap((p) => [p.image, ...p.gallery]),
      ...BRAND_LIST.map((b) => b.logo),
    ];

    const timer = window.setTimeout(() => {
      warmImageCache(urls, 8);
    }, 120);

    return () => window.clearTimeout(timer);
  }, [products, settings.heroImage, settings.heroSlides, settings.logoUrl]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const navigate = (view: ActiveView) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const targetPath = viewToPath(view, products);
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (targetPath && targetPath !== currentFull) {
        window.history.pushState(null, '', targetPath);
      }
    }
    if (view.type === 'checkout') {
      trackGaEvent(settings.seo?.ga4MeasurementId, 'begin_checkout', {
        currency: 'PKR',
        value: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        items: cartItems.map((item) => ({
          item_id: item.productId,
          item_name: item.title,
          item_brand: item.brand,
          price: item.price,
          quantity: item.quantity,
        })),
      });
    }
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

    trackGaEvent(settings.seo?.ga4MeasurementId, 'add_to_cart', {
      currency: 'PKR',
      value: price * quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.title,
          item_brand: product.brand,
          item_category: product.categoryName,
          price,
          quantity,
        },
      ],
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
    trackGaEvent(settings.seo?.ga4MeasurementId, 'purchase', {
      transaction_id: order.id,
      currency: 'PKR',
      value: order.total,
      shipping: 0,
      items: order.items.map((item) => ({
        item_id: item.productId,
        item_name: item.title,
        item_brand: item.brand,
        price: item.price,
        quantity: item.quantity,
      })),
    });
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
    trackGaEvent(settings.seo?.ga4MeasurementId, 'generate_lead', {
      event_category: 'inquiry',
      event_label: inquiry.subject,
    });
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
        const product = products.find(
          (p) => p.id === activeView.productId || p.slug === activeView.productId
        );
        if (!product) {
          return (
            <NotFoundView
              path={`/product/${activeView.productId}`}
              onNavigate={navigate}
            />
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
      case 'brands':
        return <BrandsView onNavigate={navigate} />;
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
      case 'not-found':
        return <NotFoundView path={activeView.path} onNavigate={navigate} />;
      default:
        return <NotFoundView path="/" onNavigate={navigate} />;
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
