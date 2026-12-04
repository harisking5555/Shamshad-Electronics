export type CategoryId =
  | 'air-conditioners'
  | 'refrigerators'
  | 'led-tvs'
  | 'washing-machines'
  | 'kitchen-appliances'
  | 'water-dispensers'
  | 'air-coolers'
  | 'home-audio'
  | 'home-appliances'
  | 'geysers-heaters';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  image: string;
  startingPrice: number;
  modelCountLabel: string;
}

export interface BrandItem {
  name: string;
  logo: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  regularPrice: number;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface PriceHistoryPoint {
  month: string;
  price: number;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  categoryId: CategoryId;
  categoryName: string;
  brand: string;
  title: string;
  shortSubtitle: string;
  description: string;
  image: string;
  gallery: string[];
  price: number;
  regularPrice: number;
  inStock: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  warranty: string;
  deliveryEstimate: string;
  rating: number;
  reviewCount: number;
  keyHighlights: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  priceHistory: PriceHistoryPoint[];
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  title: string;
  brand: string;
  image: string;
  price: number;
  regularPrice: number;
  quantity: number;
}

export type PaymentMethod = 'cod' | 'emi' | 'bank-transfer' | 'easypaisa-jazzcash';

export interface OrderCustomer {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  landmark?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: 'Confirmed' | 'Quality Check' | 'Dispatched' | 'Delivered';
  estimatedDelivery: string;
  customer: OrderCustomer;
  paymentMethod: PaymentMethod;
  emiBank?: string;
  emiMonths?: number;
  deliveryMethod: 'standard' | 'express';
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
}

export interface BranchAddress {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  priceNote: string;
  badge: string;
  image: string;
  ctaLabel: string;
  targetViewType: 'catalog' | 'emi-plans' | 'air-conditioners';
}

export interface StoreSeoConfig {
  ga4MeasurementId: string;
  googleSiteVerification: string;
  canonicalBaseUrl: string;
  defaultKeywords: string;
}

export interface StoreSettings {
  name: string;
  shortName: string;
  foundedYear: number;
  tagline: string;
  logoUrl: string;
  heroImage: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  hours: string;
  freeDeliveryNote: string;
  freeDeliveryThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  promoCode: string;
  promoPercent: number;
  branches: BranchAddress[];
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
  bankTransferDetails: {
    bankName: string;
    branchName: string;
    accountTitle: string;
    iban: string;
  };
  walletDetails: {
    accountTitle: string;
    number: string;
    services: string;
  };
  partnerBanks: {
    name: string;
    plans: number[];
    markup: string;
  }[];
  marqueeItems: string[];
  heroSlides: HeroSlide[];
  aboutHeadline: string;
  aboutSummary: string;
  seo?: StoreSeoConfig;
}

export interface CustomerInquiry {
  id: string;
  name: string;
  phone: string;
  subject?: string;
  message: string;
  createdAt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  city: string;
  productPurchased: string;
  rating: number;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type ActiveView =
  | { type: 'home' }
  | { type: 'catalog'; categoryId?: CategoryId; brand?: string; query?: string }
  | { type: 'product'; productId: string }
  | { type: 'checkout' }
  | { type: 'order-confirmation'; orderId: string }
  | { type: 'brands' }
  | { type: 'emi-plans' }
  | { type: 'about' }
  | { type: 'contact' }
  | { type: 'admin' }
  | { type: 'not-found'; path: string };
