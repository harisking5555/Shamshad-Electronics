export type CategoryId =
  | 'air-conditioners'
  | 'refrigerators'
  | 'led-tvs'
  | 'washing-machines'
  | 'kitchen-appliances'
  | 'water-dispensers'
  | 'air-coolers'
  | 'home-audio';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  image: string;
  startingPrice: number;
  modelCountLabel: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  regularPrice: number;
  sku: string;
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
  modelCode: string;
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
  sku: string;
  title: string;
  brand: string;
  image: string;
  price: number;
  regularPrice: number;
  quantity: number;
}

export type PaymentMethod = 'cod' | 'emi' | 'bank-transfer';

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
  | { type: 'track-order'; initialOrderId?: string }
  | { type: 'emi-plans' }
  | { type: 'about' }
  | { type: 'contact' };
