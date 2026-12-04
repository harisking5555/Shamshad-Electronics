import React, { useState } from 'react';
import { signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  MessageSquare,
  Plus,
  Pencil,
  Copy,
  Trash2,
  Upload,
  LogOut,
  ArrowLeft,
  AlertCircle,
  Search,
  Eye,
  EyeOff,
  Save,
  Building2,
  MapPin,
  Phone,
  Globe,
  Image as ImageIcon,
  X,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  BarChart3,
} from 'lucide-react';
import { ADMIN_UID, auth } from '../firebase/client';
import { BRANDS, CATEGORIES, DEFAULT_STORE_SETTINGS } from '../data/catalog';
import {
  CategoryId,
  CustomerInquiry,
  Order,
  Product,
  ProductSpec,
  ProductVariant,
  StoreSettings,
} from '../types/store';
import { formatPKR } from '../utils/format';
import { runSiteSeoAudit, SEO_KEYWORD_MAP } from '../utils/seo';
import {
  deleteInquiryFromFirestore,
  deleteProductFromFirestore,
  saveProductToFirestore,
  saveStoreSettingsToFirestore,
  updateOrderStatusInFirestore,
  uploadImageToImgBB,
} from '../services/storeService';
import { ProductImage } from './ProductImage';

interface AdminViewProps {
  user: User | null;
  authLoading: boolean;
  products: Product[];
  settings: StoreSettings;
  orders: Order[];
  inquiries: CustomerInquiry[];
  onExitAdmin: () => void;
  onShowToast: (message: string) => void;
}

type AdminTab = 'overview' | 'products' | 'settings' | 'orders' | 'inquiries';

const createEmptyProduct = (defaultCategory: CategoryId = 'air-conditioners'): Product => {
  const id = `prod-${Date.now()}`;
  const matchedCat = CATEGORIES.find((c) => c.id === defaultCategory);
  return {
    id,
    slug: id,
    categoryId: defaultCategory,
    categoryName: matchedCat ? matchedCat.name : 'Air Conditioners',
    brand: BRANDS[0],
    title: '',
    shortSubtitle: '',
    description: '',
    image: '/src/assets/images/prod_air_conditioner_1795715575905.jpg',
    gallery: ['/src/assets/images/prod_air_conditioner_1795715575905.jpg'],
    price: 0,
    regularPrice: 0,
    inStock: true,
    isFeatured: false,
    isBestSeller: false,
    warranty: '1 Year Official Brand Warranty',
    deliveryEstimate: 'Free Nationwide Delivery (24–48 Hours)',
    rating: 4.8,
    reviewCount: 0,
    keyHighlights: ['100% Genuine Sealed Unit', 'Official Brand Warranty Card'],
    variants: [
      { id: 'standard', label: 'Standard Option', price: 0, regularPrice: 0, inStock: true },
    ],
    specs: [{ label: 'Warranty', value: 'Official Brand Warranty' }],
    priceHistory: [
      { month: 'Aug', price: 0 },
      { month: 'Oct', price: 0 },
      { month: 'Nov', price: 0 },
    ],
    reviews: [],
  };
};

export const AdminView: React.FC<AdminViewProps> = ({
  user,
  authLoading,
  products,
  settings,
  orders,
  inquiries,
  onExitAdmin,
  onShowToast,
}) => {
  // Login form state (Email + Password only)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin panel state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Site settings draft state
  const mergeSeoDefaults = (s: StoreSettings): StoreSettings => ({
    ...s,
    seo: {
      ...(DEFAULT_STORE_SETTINGS.seo || {
        ga4MeasurementId: 'G-RJ87NEWC3Q',
        googleSiteVerification: '',
        canonicalBaseUrl: 'https://shamshadelectronics.store',
        defaultKeywords: '',
      }),
      ...(s.seo || {}),
    },
  });

  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(() =>
    mergeSeoDefaults(settings)
  );
  const [savingSettings, setSavingSettings] = useState(false);

  React.useEffect(() => {
    setSettingsDraft(mergeSeoDefaults(settings));
  }, [settings]);

  const isAuthorizedAdmin = Boolean(user && user.uid === ADMIN_UID);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (cred.user.uid !== ADMIN_UID) {
        await signOut(auth);
        setLoginError('This account does not have administrator access for Shamshad Electronics.');
      } else {
        onShowToast('Signed in to Shamshad Electronics Admin Panel');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      if (msg.includes('invalid-credential') || msg.includes('wrong-password') || msg.includes('user-not-found')) {
        setLoginError('Invalid email or password. Please check your credentials and try again.');
      } else if (msg.includes('too-many-requests')) {
        setLoginError('Too many attempts. Please wait a moment before trying again.');
      } else {
        setLoginError(msg);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onShowToast('Signed out of Admin Panel');
  };

  const handleImageFileUpload = async (
    file: File,
    onSuccessUrl: (url: string) => void
  ) => {
    setUploadError('');
    setUploadingImage(true);
    try {
      const url = await uploadImageToImgBB(file);
      onSuccessUrl(url);
      onShowToast('Image uploaded to ImgBB successfully');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed';
      setUploadError(msg);
      onShowToast(msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.title.trim()) {
      onShowToast('Please enter a product title');
      return;
    }

    setSavingProduct(true);
    try {
      const cat = CATEGORIES.find((c) => c.id === editingProduct.categoryId);
      const slugBase = editingProduct.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const cleanProduct: Product = {
        ...editingProduct,
        slug: editingProduct.slug || slugBase || editingProduct.id,
        categoryName: cat ? cat.name : editingProduct.categoryName,
        gallery:
          editingProduct.gallery.filter((g) => g.trim()).length > 0
            ? editingProduct.gallery.filter((g) => g.trim())
            : [editingProduct.image],
        keyHighlights: editingProduct.keyHighlights.filter((h) => h.trim()),
        specs: editingProduct.specs.filter((s) => s.label.trim() && s.value.trim()),
        variants:
          editingProduct.variants.length > 0
            ? editingProduct.variants.map((v) => ({
                ...v,
                price: Number(v.price) || Number(editingProduct.price),
                regularPrice: Number(v.regularPrice) || Number(editingProduct.regularPrice),
              }))
            : [
                {
                  id: 'standard',
                  label: editingProduct.shortSubtitle || 'Standard',
                  price: Number(editingProduct.price),
                  regularPrice: Number(editingProduct.regularPrice),
                  inStock: editingProduct.inStock,
                },
              ],
        price: Number(editingProduct.price),
        regularPrice: Number(editingProduct.regularPrice),
      };

      await saveProductToFirestore(cleanProduct);
      onShowToast(`Saved "${cleanProduct.title}"`);
      setEditingProduct(null);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDuplicateProduct = async (product: Product) => {
    const newId = `${product.id.slice(0, 100)}-copy-${Date.now().toString().slice(-4)}`;
    const duplicated: Product = {
      ...product,
      id: newId,
      slug: `${product.slug}-copy`,
      title: `${product.title.slice(0, 170)} (Copy)`,
      isFeatured: false,
    };
    try {
      await saveProductToFirestore(duplicated);
      onShowToast(`Duplicated "${product.title}"`);
      setEditingProduct(duplicated);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Could not duplicate product');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProductFromFirestore(productId);
      setDeleteConfirmId(null);
      onShowToast('Product deleted from catalog');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Could not delete product');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveStoreSettingsToFirestore(settingsDraft);
      onShowToast('Website settings updated live');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Could not save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleOrderStatusChange = async (order: Order, status: Order['status']) => {
    try {
      await updateOrderStatusInFirestore(order, status);
      onShowToast(`Order ${order.id} updated to ${status}`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Could not update order');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-6">
        <div className="bg-white border border-[#DCE2EA] rounded-xl px-8 py-6 text-sm font-medium text-[#4B5563]">
          Checking administrator session...
        </div>
      </div>
    );
  }

  // Clean Email + Password ONLY Login Screen
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#DCE2EA] rounded-2xl p-7 sm:p-9 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <img
              src={settings.logoUrl}
              alt={settings.name}
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain mx-auto"
            />
            <h1 className="font-display font-bold text-2xl text-[#0E4478] pt-2">
              Admin Sign In
            </h1>
            <p className="text-xs text-[#6B7280]">
              Enter your administrator email and password to manage Shamshad Electronics.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2 text-xs text-[#B91C1C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#374151] mb-1.5">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shamshadelectronics.store"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg text-[#18212F] focus:outline-none focus:border-[#0E4478]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#374151] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-3.5 pr-16 py-2.5 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg text-[#18212F] focus:outline-none focus:border-[#0E4478]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B5563] hover:text-[#0E4478]"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] disabled:opacity-60 rounded-lg transition-colors"
            >
              {loginLoading ? 'Signing In...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#E5E9F0] text-center">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      productCategoryFilter === 'all' || p.categoryId === productCategoryFilter;
    const q = productSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Admin Header Bar */}
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={settings.logoUrl}
            alt={settings.name}
            referrerPolicy="no-referrer"
            className="h-10 sm:h-12 w-auto object-contain"
          />
          <div>
            <h1 className="font-display font-bold text-lg sm:text-xl text-[#0E4478]">
              Shamshad Electronics Admin Panel
            </h1>
            <p className="text-xs text-[#6B7280]">Signed in: {user?.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#374151] bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Store</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'settings', label: 'Website & Store Settings', icon: Settings },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
          ] as { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#0E4478] text-white shadow-sm'
                  : 'bg-white text-[#374151] border border-[#DCE2EA] hover:border-[#0E4478]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              { label: 'Total Products', value: String(products.length), sub: `Across ${CATEGORIES.length} categories` },
              { label: 'Total Orders', value: String(orders.length), sub: 'Cash on Delivery & EMI' },
              { label: 'Order Volume', value: formatPKR(totalRevenue), sub: 'Free delivery active' },
              { label: 'Customer Inquiries', value: String(inquiries.length), sub: 'Contact form submissions' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white border border-[#DCE2EA] rounded-xl p-4 sm:p-5">
                <p className="text-xs font-medium text-[#6B7280]">{stat.label}</p>
                <p className="font-display font-bold text-xl sm:text-2xl text-[#0E4478] mt-1 tabular-nums">
                  {stat.value}
                </p>
                <p className="text-[11px] text-[#4B5563] mt-1">{stat.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4">
              <h2 className="font-display font-bold text-base text-[#18212F]">
                Quick Management Actions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    setEditingProduct(
                      createEmptyProduct(
                        productCategoryFilter !== 'all' ? productCategoryFilter : 'air-conditioners'
                      )
                    );
                  }}
                  className="inline-flex items-center justify-center gap-2 p-3.5 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="inline-flex items-center justify-center gap-2 p-3.5 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>Edit Branches, Bank &amp; Links</span>
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-2 text-xs text-[#4B5563]">
              <h2 className="font-display font-bold text-base text-[#18212F]">
                Active Storefront Summary
              </h2>
              <p><strong className="text-[#18212F]">Phone / WhatsApp:</strong> {settings.phone}</p>
              <p><strong className="text-[#18212F]">Bank Account:</strong> {settings.bankTransferDetails.bankName} · {settings.bankTransferDetails.iban}</p>
              <p><strong className="text-[#18212F]">EasyPaisa / JazzCash:</strong> {settings.walletDetails.number} ({settings.walletDetails.accountTitle})</p>
              <p><strong className="text-[#18212F]">Branches Configured:</strong> {settings.branches.length} Locations</p>
            </div>
          </div>

          {/* SEO Audit, Keyword Mapping & Sitemap Tools */}
          {(() => {
            const seoAudit = runSiteSeoAudit(products, settings);
            return (
              <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E9F0] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#EEF3F8] flex items-center justify-center text-[#0E4478]">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-base sm:text-lg text-[#0E4478]">
                        A–Z Technical &amp; On-Page SEO Audit
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        Live verification of Meta Tags, Clean URLs, JSON-LD Schema, XML Sitemap &amp; GA4
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ECFDF5] text-[#0F7A48] border border-[#A7F3D0]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>SEO Score: {seoAudit.score}%</span>
                    </span>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0E4478] bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA]"
                    >
                      <span>XML Sitemap</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0E4478] bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA]"
                    >
                      <span>Robots.txt</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {seoAudit.checks.map((item) => (
                    <div
                      key={item.label}
                      className={`p-3.5 rounded-lg border flex items-start gap-2.5 ${
                        item.passed
                          ? 'bg-[#F8FAFC] border-[#DCE2EA]'
                          : 'bg-[#FFFBEB] border-[#FDE68A]'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          item.passed ? 'text-[#0F7A48]' : 'text-[#D97706]'
                        }`}
                      />
                      <div>
                        <p className="text-xs font-bold text-[#18212F]">{item.label}</p>
                        <p className="text-[11px] text-[#4B5563] mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <h3 className="font-display font-bold text-sm text-[#18212F] mb-2.5">
                    Page-by-Page Keyword Mapping &amp; Search Intent Strategy
                  </h3>
                  <div className="overflow-x-auto border border-[#DCE2EA] rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#F8FAFC] text-[#374151] border-b border-[#DCE2EA]">
                        <tr>
                          <th className="py-2.5 px-3 font-semibold">Page</th>
                          <th className="py-2.5 px-3 font-semibold">Clean URL</th>
                          <th className="py-2.5 px-3 font-semibold">Search Intent</th>
                          <th className="py-2.5 px-3 font-semibold">Target Keywords</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E9F0]">
                        {SEO_KEYWORD_MAP.map((row) => (
                          <tr key={row.urlPattern} className="hover:bg-[#F8FAFC]">
                            <td className="py-2 px-3 font-semibold text-[#0E4478] whitespace-nowrap">
                              {row.page}
                            </td>
                            <td className="py-2 px-3 font-mono text-[11px] text-[#0369A1] whitespace-nowrap">
                              {row.urlPattern}
                            </td>
                            <td className="py-2 px-3 text-[#4B5563] whitespace-nowrap">
                              {row.searchIntent}
                            </td>
                            <td className="py-2 px-3 text-[#374151]">{row.primaryKeywords}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 2: PRODUCTS CRUD (Add, Edit, Duplicate, Delete — NO SKU) */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products by title or brand..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#0E4478]"
                />
              </div>
              <select
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value as CategoryId | 'all')}
                className="px-3 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg text-[#18212F]"
              >
                <option value="all">All Categories ({CATEGORIES.length})</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() =>
                setEditingProduct(
                  createEmptyProduct(
                    productCategoryFilter !== 'all' ? productCategoryFilter : 'air-conditioners'
                  )
                )
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          {/* Product List */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
            <div className="divide-y divide-[#E5E9F0]">
              {filteredProducts.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#6B7280]">
                  No products found matching your search.
                </div>
              ) : (
                filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-14 rounded-lg bg-white border border-[#DCE2EA] p-1 flex items-center justify-center overflow-hidden shrink-0">
                        <ProductImage
                          src={product.image}
                          alt={product.title}
                          className="max-w-full max-h-full w-auto h-auto object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                          <span className="text-[#0369A1] uppercase">{product.brand}</span>
                          <span className="text-[#9CA3AF]">·</span>
                          <span className="text-[#4B5563]">{product.categoryName}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] ${
                              product.inStock
                                ? 'bg-[#ECFDF5] text-[#0F7A48]'
                                : 'bg-[#FEF2F2] text-[#B91C1C]'
                            }`}
                          >
                            {product.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                          {product.isFeatured && (
                            <span className="px-2 py-0.5 rounded text-[10px] bg-[#EEF3F8] text-[#0E4478]">
                              Featured
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-semibold text-sm text-[#18212F] truncate mt-0.5">
                          {product.title}
                        </h3>
                        <p className="text-xs font-bold text-[#0E4478] tabular-nums mt-0.5">
                          {formatPKR(product.price)}
                          {product.regularPrice > product.price && (
                            <span className="text-[#9CA3AF] line-through font-normal ml-2">
                              {formatPKR(product.regularPrice)}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(JSON.parse(JSON.stringify(product)))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateProduct(product)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white border border-[#DCE2EA] hover:border-[#0E4478] rounded-lg transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>

                      {deleteConfirmId === product.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-[#4B5563] bg-[#F3F5F8] rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(product.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMPLETE WEBSITE SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Contact & Delivery */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0E4478]">
              <Phone className="w-4 h-4 text-[#0369A1]" />
              <h2 className="font-display font-bold text-base sm:text-lg">
                Contact Info, Free Delivery &amp; Promo
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">Store Name</label>
                <input
                  type="text"
                  value={settingsDraft.name}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">Phone Number</label>
                <input
                  type="text"
                  value={settingsDraft.phone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  WhatsApp Number (with 92)
                </label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">Email Address</label>
                <input
                  type="email"
                  value={settingsDraft.email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">Business Hours</label>
                <input
                  type="text"
                  value={settingsDraft.hours}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, hours: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Free Delivery Banner Text
                </label>
                <input
                  type="text"
                  value={settingsDraft.freeDeliveryNote}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, freeDeliveryNote: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">Promo Code</label>
                <input
                  type="text"
                  value={settingsDraft.promoCode}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, promoCode: e.target.value.toUpperCase() })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Promo Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={settingsDraft.promoPercent}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, promoPercent: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg tabular-nums"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs font-semibold text-[#374151] mb-1">Logo Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={settingsDraft.logoUrl}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })}
                    className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                  <label className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        handleImageFileUpload(file, (url) => {
                          setSettingsDraft((prev) => ({ ...prev, logoUrl: url }));
                        });
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Both Branch Addresses */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#0E4478]">
                <MapPin className="w-4 h-4 text-[#0369A1]" />
                <h2 className="font-display font-bold text-base sm:text-lg">
                  Showroom Branches (Two Addresses)
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettingsDraft({
                    ...settingsDraft,
                    branches: [
                      ...settingsDraft.branches,
                      {
                        id: `branch-${Date.now()}`,
                        name: `Branch ${settingsDraft.branches.length + 1}`,
                        address: '',
                        city: 'Charsadda',
                        phone: settingsDraft.phone,
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Branch</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {settingsDraft.branches.map((branch, idx) => (
                <div
                  key={branch.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                      Branch #{idx + 1}
                    </span>
                    {settingsDraft.branches.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsDraft({
                            ...settingsDraft,
                            branches: settingsDraft.branches.filter((_, i) => i !== idx),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#DC2626] hover:underline"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={branch.name}
                    onChange={(e) => {
                      const updated = [...settingsDraft.branches];
                      updated[idx] = { ...branch, name: e.target.value };
                      setSettingsDraft({ ...settingsDraft, branches: updated });
                    }}
                    placeholder="Branch Name"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg"
                  />
                  <textarea
                    rows={2}
                    value={branch.address}
                    onChange={(e) => {
                      const updated = [...settingsDraft.branches];
                      updated[idx] = { ...branch, address: e.target.value };
                      setSettingsDraft({ ...settingsDraft, branches: updated });
                    }}
                    placeholder="Complete Branch Address"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={branch.city}
                      onChange={(e) => {
                        const updated = [...settingsDraft.branches];
                        updated[idx] = { ...branch, city: e.target.value };
                        setSettingsDraft({ ...settingsDraft, branches: updated });
                      }}
                      placeholder="City"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DCE2EA] rounded-lg"
                    />
                    <input
                      type="text"
                      value={branch.phone}
                      onChange={(e) => {
                        const updated = [...settingsDraft.branches];
                        updated[idx] = { ...branch, phone: e.target.value };
                        setSettingsDraft({ ...settingsDraft, branches: updated });
                      }}
                      placeholder="Branch Phone"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#DCE2EA] rounded-lg tabular-nums"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bank & Mobile Wallet Accounts */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0E4478]">
              <Building2 className="w-4 h-4 text-[#0369A1]" />
              <h2 className="font-display font-bold text-base sm:text-lg">
                Bank Account &amp; EasyPaisa / JazzCash Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankTransferDetails.bankName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankTransferDetails: {
                        ...settingsDraft.bankTransferDetails,
                        bankName: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Bank Branch
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankTransferDetails.branchName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankTransferDetails: {
                        ...settingsDraft.bankTransferDetails,
                        branchName: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Bank Account Title
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankTransferDetails.accountTitle}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankTransferDetails: {
                        ...settingsDraft.bankTransferDetails,
                        accountTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Bank IBAN Number
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankTransferDetails.iban}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankTransferDetails: {
                        ...settingsDraft.bankTransferDetails,
                        iban: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  EasyPaisa &amp; JazzCash Number
                </label>
                <input
                  type="text"
                  value={settingsDraft.walletDetails.number}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      walletDetails: {
                        ...settingsDraft.walletDetails,
                        number: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  EasyPaisa / JazzCash Account Title
                </label>
                <input
                  type="text"
                  value={settingsDraft.walletDetails.accountTitle}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      walletDetails: {
                        ...settingsDraft.walletDetails,
                        accountTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0E4478]">
              <Globe className="w-4 h-4 text-[#0369A1]" />
              <h2 className="font-display font-bold text-base sm:text-lg">
                Social Media Links
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Facebook Page URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.social.facebook}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      social: { ...settingsDraft.social, facebook: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Instagram Profile URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.social.instagram}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      social: { ...settingsDraft.social, instagram: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  TikTok Profile URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.social.tiktok}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      social: { ...settingsDraft.social, tiktok: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Hero Banner Slides & About Copy */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0E4478]">
              <ImageIcon className="w-4 h-4 text-[#0369A1]" />
              <h2 className="font-display font-bold text-base sm:text-lg">
                Hero Banner Slides &amp; About Section
              </h2>
            </div>

            <div className="space-y-4">
              {settingsDraft.heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA] space-y-3"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                    Banner Slide #{idx + 1}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => {
                        const updated = [...settingsDraft.heroSlides];
                        updated[idx] = { ...slide, title: e.target.value };
                        setSettingsDraft({ ...settingsDraft, heroSlides: updated });
                      }}
                      placeholder="Headline"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg"
                    />
                    <input
                      type="text"
                      value={slide.priceNote}
                      onChange={(e) => {
                        const updated = [...settingsDraft.heroSlides];
                        updated[idx] = { ...slide, priceNote: e.target.value };
                        setSettingsDraft({ ...settingsDraft, heroSlides: updated });
                      }}
                      placeholder="Price Highlight"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={slide.image}
                      onChange={(e) => {
                        const updated = [...settingsDraft.heroSlides];
                        updated[idx] = { ...slide, image: e.target.value };
                        setSettingsDraft({ ...settingsDraft, heroSlides: updated });
                      }}
                      placeholder="Banner Image URL"
                      className="flex-1 px-3 py-2 text-xs bg-white border border-[#DCE2EA] rounded-lg"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0E4478] bg-white border border-[#DCE2EA] hover:border-[#0E4478] rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload via ImgBB</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          handleImageFileUpload(file, (url) => {
                            setSettingsDraft((prev) => {
                              const updated = [...prev.heroSlides];
                              if (updated[idx]) {
                                updated[idx] = { ...updated[idx], image: url };
                              }
                              return { ...prev, heroSlides: updated };
                            });
                          });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  About Us Headline
                </label>
                <input
                  type="text"
                  value={settingsDraft.aboutHeadline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutHeadline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  About Us Description
                </label>
                <textarea
                  rows={3}
                  value={settingsDraft.aboutSummary}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutSummary: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* SEO, Google Analytics 4 & Search Console Settings */}
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0E4478] flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#0369A1]" />
              <span>SEO, Google Analytics (GA4) &amp; Search Console</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Google Analytics 4 (GA4) Measurement ID
                </label>
                <input
                  type="text"
                  value={settingsDraft.seo?.ga4MeasurementId || ''}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: {
                        ...(settingsDraft.seo || {
                          ga4MeasurementId: 'G-RJ87NEWC3Q',
                          googleSiteVerification: '',
                          canonicalBaseUrl: 'https://shamshadelectronics.store',
                          defaultKeywords: '',
                        }),
                        ga4MeasurementId: e.target.value,
                      },
                    })
                  }
                  placeholder="G-RJ87NEWC3Q"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Google Search Console Verification Code
                </label>
                <input
                  type="text"
                  value={settingsDraft.seo?.googleSiteVerification || ''}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: {
                        ...(settingsDraft.seo || {
                          ga4MeasurementId: 'G-RJ87NEWC3Q',
                          googleSiteVerification: '',
                          canonicalBaseUrl: 'https://shamshadelectronics.store',
                          defaultKeywords: '',
                        }),
                        googleSiteVerification: e.target.value,
                      },
                    })
                  }
                  placeholder="Paste verification token or meta content value"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Canonical Store Domain
                </label>
                <input
                  type="url"
                  value={settingsDraft.seo?.canonicalBaseUrl || 'https://shamshadelectronics.store'}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: {
                        ...(settingsDraft.seo || {
                          ga4MeasurementId: 'G-RJ87NEWC3Q',
                          googleSiteVerification: '',
                          canonicalBaseUrl: 'https://shamshadelectronics.store',
                          defaultKeywords: '',
                        }),
                        canonicalBaseUrl: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Default Store Meta Keywords
                </label>
                <input
                  type="text"
                  value={settingsDraft.seo?.defaultKeywords || ''}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: {
                        ...(settingsDraft.seo || {
                          ga4MeasurementId: 'G-RJ87NEWC3Q',
                          googleSiteVerification: '',
                          canonicalBaseUrl: 'https://shamshadelectronics.store',
                          defaultKeywords: '',
                        }),
                        defaultKeywords: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving Settings...' : 'Save All Website Settings'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E5E9F0]">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0E4478]">
              Customer Orders ({orders.length})
            </h2>
          </div>
          <div className="divide-y divide-[#E5E9F0]">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B7280]">No orders placed yet.</div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-bold text-sm sm:text-base text-[#0E4478] tabular-nums">
                        Order #{order.id} · {formatPKR(order.total)}
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        {order.customer.fullName} · {order.customer.phone} · {order.customer.city}
                      </p>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        {order.customer.address} · Payment: {order.paymentMethod.toUpperCase()} · {order.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-[#374151]">Status:</label>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(order, e.target.value as Order['status'])
                        }
                        className="px-3 py-1.5 text-xs font-semibold bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg text-[#0E4478]"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Quality Check">Quality Check</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-[#F8FAFC] border border-[#E5E9F0] px-2.5 py-1 rounded-md text-[#374151]"
                      >
                        {item.title} ({item.variantLabel}) × {item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: CUSTOMER INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E5E9F0]">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0E4478]">
              Contact Form Inquiries ({inquiries.length})
            </h2>
          </div>
          <div className="divide-y divide-[#E5E9F0]">
            {inquiries.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B7280]">
                No customer inquiries submitted yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-[#18212F]">
                      {inq.name} · <span className="text-[#0369A1] tabular-nums">{inq.phone}</span>
                    </p>
                    {inq.subject && (
                      <p className="text-xs font-semibold text-[#0E4478]">{inq.subject}</p>
                    )}
                    <p className="text-xs sm:text-sm text-[#374151]">{inq.message}</p>
                    <p className="text-[11px] text-[#6B7280]">{inq.createdAt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteInquiryFromFirestore(inq.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PRODUCT ADD / EDIT MODAL (NO SKU FIELD) */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-[#092E54]/55 backdrop-blur-[2px]"
            onClick={() => setEditingProduct(null)}
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white border border-[#DCE2EA] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E9F0] flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#0E4478]">
                {products.some((p) => p.id === editingProduct.id) ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#374151] bg-[#F3F5F8] hover:bg-[#E5E9F0] rounded-lg"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-5 space-y-5">
              {uploadError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {uploadError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.title}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, title: e.target.value })
                    }
                    placeholder="e.g. Gree 1.5 Ton Fairy T3 Heat & Cool DC Inverter AC"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Category *
                  </label>
                  <select
                    value={editingProduct.categoryId}
                    onChange={(e) => {
                      const catId = e.target.value as CategoryId;
                      const cat = CATEGORIES.find((c) => c.id === catId);
                      setEditingProduct({
                        ...editingProduct,
                        categoryId: catId,
                        categoryName: cat ? cat.name : editingProduct.categoryName,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    list="brand-suggestions"
                    value={editingProduct.brand}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, brand: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                  <datalist id="brand-suggestions">
                    {BRANDS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Sale Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Regular / Market Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProduct.regularPrice}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        regularPrice: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Short Subtitle
                  </label>
                  <input
                    type="text"
                    value={editingProduct.shortSubtitle}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortSubtitle: e.target.value })
                    }
                    placeholder="e.g. T3 Tropical Compressor · 60% Energy Saving"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Warranty Details
                  </label>
                  <input
                    type="text"
                    value={editingProduct.warranty}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, warranty: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Delivery Timeline
                  </label>
                  <input
                    type="text"
                    value={editingProduct.deliveryEstimate}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, deliveryEstimate: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.inStock}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#0E4478]"
                    />
                    <span>In Stock (Available)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isFeatured)}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#0E4478]"
                    />
                    <span>Show in Today&rsquo;s Best Prices (Featured)</span>
                  </label>
                </div>
              </div>

              {/* ImgBB Main Image Upload + Gallery */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA] space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0E4478]">
                  Product Image (ImgBB Upload or Direct URL)
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="w-20 h-16 rounded-lg bg-white border border-[#DCE2EA] p-1 flex items-center justify-center overflow-hidden shrink-0">
                    <ProductImage
                      src={editingProduct.image}
                      alt="Preview"
                      className="max-w-full max-h-full w-auto h-auto object-contain"
                    />
                  </div>
                  <input
                    type="text"
                    value={editingProduct.image}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        image: e.target.value,
                        gallery: [e.target.value, ...editingProduct.gallery.slice(1)],
                      })
                    }
                    placeholder="Paste ImgBB URL or upload image..."
                    className="flex-1 px-3 py-2 text-xs bg-white border border-[#DCE2EA] rounded-lg"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload to ImgBB'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        handleImageFileUpload(file, (url) => {
                          setEditingProduct((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  image: url,
                                  gallery: [url, ...prev.gallery.filter((g) => g !== prev.image)],
                                }
                              : prev
                          );
                        });
                      }}
                    />
                  </label>
                </div>

                {/* Extra Gallery Images */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#374151]">
                      Additional Gallery Images
                    </span>
                    <label className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E4478] hover:underline cursor-pointer">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Gallery Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImage}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          handleImageFileUpload(file, (url) => {
                            setEditingProduct((prev) =>
                              prev ? { ...prev, gallery: [...prev.gallery, url] } : prev
                            );
                          });
                        }}
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {editingProduct.gallery.map((gUrl, idx) => (
                      <div key={idx} className="relative w-16 h-14 p-1 flex items-center justify-center rounded border border-[#DCE2EA] overflow-hidden bg-white">
                        <ProductImage src={gUrl} alt={`Gallery ${idx + 1}`} className="max-w-full max-h-full w-auto h-auto object-contain" />
                        {editingProduct.gallery.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                gallery: editingProduct.gallery.filter((_, i) => i !== idx),
                              })
                            }
                            className="absolute top-0.5 right-0.5 bg-white/90 text-[#DC2626] rounded px-1 text-[10px] font-bold"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Variants / Capacities (NO SKU) */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0E4478]">
                    Product Options / Capacities
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          ...editingProduct.variants,
                          {
                            id: `opt-${Date.now()}`,
                            label: 'New Option',
                            price: editingProduct.price,
                            regularPrice: editingProduct.regularPrice,
                            inStock: true,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Option</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editingProduct.variants.map((variant: ProductVariant, idx: number) => (
                    <div key={variant.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={variant.label}
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...variant, label: e.target.value };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        placeholder="Option Label (e.g. 1.5 Ton White)"
                        className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-white border border-[#DCE2EA] rounded-lg"
                      />
                      <input
                        type="number"
                        value={variant.price}
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...variant, price: Number(e.target.value) };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        placeholder="Sale Price (PKR)"
                        className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-[#DCE2EA] rounded-lg tabular-nums"
                      />
                      <input
                        type="number"
                        value={variant.regularPrice}
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...variant, regularPrice: Number(e.target.value) };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        placeholder="Regular Price (PKR)"
                        className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-[#DCE2EA] rounded-lg tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variants: editingProduct.variants.filter((_, i) => i !== idx),
                          })
                        }
                        className="sm:col-span-1 text-xs text-[#DC2626] font-semibold"
                      >
                        Del
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specifications */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0E4478]">
                    Technical Specifications
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: [...editingProduct.specs, { label: '', value: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Spec</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editingProduct.specs.map((spec: ProductSpec, idx: number) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
                      <input
                        type="text"
                        value={spec.label}
                        onChange={(e) => {
                          const next = [...editingProduct.specs];
                          next[idx] = { ...spec, label: e.target.value };
                          setEditingProduct({ ...editingProduct, specs: next });
                        }}
                        placeholder="Spec Name"
                        className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-[#DCE2EA] rounded-lg"
                      />
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) => {
                          const next = [...editingProduct.specs];
                          next[idx] = { ...spec, value: e.target.value };
                          setEditingProduct({ ...editingProduct, specs: next });
                        }}
                        placeholder="Spec Value"
                        className="sm:col-span-6 px-2.5 py-1.5 text-xs bg-white border border-[#DCE2EA] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            specs: editingProduct.specs.filter((_, i) => i !== idx),
                          })
                        }
                        className="sm:col-span-1 text-xs text-[#DC2626] font-semibold"
                      >
                        Del
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E5E9F0]">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#374151] bg-[#F3F5F8] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] disabled:opacity-60 rounded-lg transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingProduct ? 'Saving...' : 'Save Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
