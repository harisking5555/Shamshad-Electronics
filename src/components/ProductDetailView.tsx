import React, { useState } from 'react';
import {
  ShieldCheck,
  Truck,
  Check,
  Plus,
  Minus,
  ShoppingCart,
  Star,
  CreditCard,
  Zap,
} from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import { ActiveView, Product, ProductReview, ProductVariant, StoreSettings } from '../types/store';
import { calculateMonthlyEMI, calculateSavingsPercent, formatPKR } from '../utils/format';
import { ProductImage } from './ProductImage';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  settings: StoreSettings;
  onNavigate: (view: ActiveView) => void;
  onAddToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onBuyNow: (product: Product, variant: ProductVariant, quantity: number) => void;
  onAddReview: (productId: string, review: ProductReview) => void;
}

type DetailTab = 'specs' | 'price-history' | 'warranty' | 'reviews';

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  relatedProducts,
  settings,
  onNavigate,
  onAddToCart,
  onBuyNow,
  onAddReview,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(product.variants[0]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [emiBank, setEmiBank] = useState(settings.partnerBanks[0]?.name || 'Bank Alfalah');
  const [emiMonths, setEmiMonths] = useState(12);
  const [activeTab, setActiveTab] = useState<DetailTab>('specs');

  const [reviewName, setReviewName] = useState('');
  const [reviewCity, setReviewCity] = useState('Charsadda');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  React.useEffect(() => {
    setSelectedVariant(product.variants[0]);
    setActiveImageIdx(0);
    setQuantity(1);
    setActiveTab('specs');
  }, [product]);

  const activePrice = selectedVariant ? selectedVariant.price : product.price;
  const activeRegularPrice = selectedVariant ? selectedVariant.regularPrice : product.regularPrice;
  const savings = calculateSavingsPercent(activePrice, activeRegularPrice);
  const monthlyEmi = calculateMonthlyEMI(activePrice, emiMonths);

  const historyPoints = product.priceHistory.length > 0
    ? product.priceHistory
    : [{ month: 'Now', price: activePrice }];
  const prices = historyPoints.map((pt) => pt.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceSpan = Math.max(1000, maxPrice - minPrice);

  const svgPoints = historyPoints
    .map((pt, idx) => {
      const x = 40 + (idx / Math.max(1, historyPoints.length - 1)) * 520;
      const y = 140 - ((pt.price - minPrice) / priceSpan) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;
    onAddReview(product.id, {
      id: `rev-${Date.now()}`,
      author: reviewName.trim(),
      city: reviewCity,
      rating: reviewRating,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      comment: reviewComment.trim(),
      verified: true,
    });
    setReviewName('');
    setReviewComment('');
    setReviewRating(5);
  };

  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum Shamshad Electronics, I want to inquire about ${product.title} (${selectedVariant?.label || ''}) listed at ${formatPKR(activePrice)}.`
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-6" aria-label="Breadcrumb">
        <button type="button" onClick={() => onNavigate({ type: 'home' })} className="hover:text-[#0E4478]">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate({ type: 'catalog', categoryId: product.categoryId })}
          className="hover:text-[#0E4478]"
        >
          {product.categoryName}
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#18212F] truncate max-w-xs sm:max-w-md">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="h-[270px] sm:h-[380px] lg:h-[440px] bg-white border border-[#E2E7EF] rounded-xl p-3 sm:p-5 flex items-center justify-center overflow-hidden relative">
            <ProductImage
              src={product.gallery[activeImageIdx] || product.image}
              alt={`${product.title} - ${product.brand} ${product.categoryName}`}
              title={`${product.title} (${formatPKR(activePrice)})`}
              priority
              className="max-w-full max-h-full w-auto h-auto object-contain"
            />
            {savings > 0 && (
              <span className="absolute top-4 left-4 text-xs font-semibold text-white bg-[#0369A1] px-3 py-1 rounded">
                Save {savings}% · {formatPKR(activeRegularPrice - activePrice)} Off
              </span>
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="flex items-center gap-3">
              {product.gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View ${product.title} photo ${idx + 1}`}
                  className={`relative w-20 h-16 p-1 rounded-lg overflow-hidden border-2 transition-colors bg-white flex items-center justify-center ${
                    activeImageIdx === idx ? 'border-[#0E4478]' : 'border-[#E2E7EF] hover:border-[#9CA3AF]'
                  }`}
                >
                  <ProductImage
                    src={imgUrl}
                    alt={`${product.title} gallery view ${idx + 1}`}
                    title={`${product.title} view ${idx + 1}`}
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="bg-white border border-[#E2E7EF] rounded-xl p-5">
            <h3 className="font-display font-semibold text-sm text-[#18212F] mb-3">
              Key Product Highlights
            </h3>
            <ul className="space-y-2">
              {product.keyHighlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#374151]">
                  <Check className="w-4 h-4 text-[#0F7A48] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[#0E4478]">
                {product.brand} · {product.categoryName}
              </span>
              <div className="flex items-center gap-1.5 text-[#374151] tabular-nums">
                <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                <span className="font-semibold">{product.rating.toFixed(1)}</span>
                <span className="text-[#6B7280]">({product.reviews.length + product.reviewCount} ratings)</span>
              </div>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#18212F] leading-tight text-balance">
              {product.title}
            </h1>
            <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{product.description}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#E2E7EF]">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display font-bold text-3xl text-[#0E4478] tabular-nums">
                {formatPKR(activePrice)}
              </span>
              {activeRegularPrice > activePrice && (
                <span className="text-base text-[#6B7280] line-through tabular-nums">
                  {formatPKR(activeRegularPrice)}
                </span>
              )}
              <span className="text-xs font-semibold text-[#0F7A48] ml-auto">
                {product.inStock ? 'In Stock · Free Nationwide Delivery' : 'Available on Order'}
              </span>
            </div>
            <p className="text-xs text-[#4B5563] mt-1.5">
              Inclusive of Official Brand Warranty · {settings.freeDeliveryNote}
            </p>
          </div>

          {product.variants.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#374151] mb-2.5">
                Select Capacity / Option
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        isSelected
                          ? 'border-[#0E4478] bg-[#EEF3F8]'
                          : 'border-[#E2E7EF] bg-white hover:border-[#9CA3AF]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#18212F]">{variant.label}</p>
                      <p className="text-xs font-bold text-[#0E4478] mt-0.5 tabular-nums">
                        {formatPKR(variant.price)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#E2E7EF] rounded-lg bg-[#F6F8FB]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#374151] hover:text-[#0E4478]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-[#18212F] tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-3 text-[#374151] hover:text-[#0E4478]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, selectedVariant, quantity)}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(product, selectedVariant, quantity)}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>

            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F7A48] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Instant Order Inquiry</span>
            </a>
          </div>

          <div className="p-4 rounded-xl border border-[#E2E7EF] bg-[#F6F8FB] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#0E4478]" />
                <span className="font-display font-semibold text-sm text-[#18212F]">
                  0% Markup Bank Installment Estimator
                </span>
              </div>
              <span className="text-xs font-bold text-[#0F7A48] tabular-nums">
                {formatPKR(monthlyEmi)} / mo
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={emiBank}
                onChange={(e) => setEmiBank(e.target.value)}
                aria-label="Select partner bank"
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E2E7EF] rounded-lg text-[#18212F]"
              >
                {settings.partnerBanks.map((bank) => (
                  <option key={bank.name} value={bank.name}>
                    {bank.name} ({bank.markup})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 bg-white border border-[#E2E7EF] rounded-lg p-1">
                {[3, 6, 9, 12].map((months) => (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setEmiMonths(months)}
                    className={`flex-1 py-1 text-xs font-semibold rounded tabular-nums transition-colors ${
                      emiMonths === months
                        ? 'bg-[#0E4478] text-white'
                        : 'text-[#4B5563] hover:text-[#18212F]'
                    }`}
                  >
                    {months}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E7EF] text-xs text-[#374151]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0E4478] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18212F]">Official Warranty</p>
                <p className="text-[#4B5563] mt-0.5">{product.warranty}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#0E4478] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18212F]">Delivery Across Pakistan</p>
                <p className="text-[#4B5563] mt-0.5">{product.deliveryEstimate}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-12 bg-white border border-[#E2E7EF] rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#E2E7EF] px-4 sm:px-6 pt-3">
          {(
            [
              { id: 'specs', label: 'Technical Specifications' },
              { id: 'price-history', label: '365-Day Price History' },
              { id: 'warranty', label: 'Warranty & Return Policy' },
              { id: 'reviews', label: `Customer Reviews (${product.reviews.length})` },
            ] as { id: DetailTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#0284C7] text-[#0E4478]'
                  : 'border-transparent text-[#4B5563] hover:text-[#18212F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === 'specs' && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <tbody>
                  {product.specs.map((spec, idx) => (
                    <tr
                      key={spec.label}
                      className={idx % 2 === 0 ? 'bg-[#F6F8FB]' : 'bg-white'}
                    >
                      <th className="py-3 px-4 text-left font-semibold text-[#374151] w-1/3 border border-[#E2E7EF]">
                        {spec.label}
                      </th>
                      <td className="py-3 px-4 text-[#18212F] border border-[#E2E7EF] tabular-nums">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'price-history' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                  <p className="text-xs text-[#4B5563]">Lowest Recorded</p>
                  <p className="font-display font-bold text-lg text-[#0F7A48] tabular-nums mt-0.5">
                    {formatPKR(minPrice)}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                  <p className="text-xs text-[#4B5563]">Peak Market Price</p>
                  <p className="font-display font-bold text-lg text-[#18212F] tabular-nums mt-0.5">
                    {formatPKR(maxPrice)}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                  <p className="text-xs text-[#4B5563]">Today&rsquo;s Showroom Price</p>
                  <p className="font-display font-bold text-lg text-[#0E4478] tabular-nums mt-0.5">
                    {formatPKR(activePrice)}
                  </p>
                </div>
              </div>

              <div className="bg-[#F6F8FB] border border-[#E2E7EF] rounded-xl p-4 overflow-x-auto">
                <svg viewBox="0 0 600 180" className="w-full min-w-[460px] h-48">
                  <line x1="40" y1="35" x2="560" y2="35" stroke="#E2E7EF" strokeDasharray="4 4" />
                  <line x1="40" y1="88" x2="560" y2="88" stroke="#E2E7EF" strokeDasharray="4 4" />
                  <line x1="40" y1="140" x2="560" y2="140" stroke="#CBD5E1" />
                  <polyline
                    fill="none"
                    stroke="#0E4478"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={svgPoints}
                  />
                  {historyPoints.map((pt, idx) => {
                    const x = 40 + (idx / Math.max(1, historyPoints.length - 1)) * 520;
                    const y = 140 - ((pt.price - minPrice) / priceSpan) * 100;
                    return (
                      <g key={pt.month}>
                        <circle cx={x} cy={y} r="4.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                        <text x={x} y="165" textAnchor="middle" fontSize="11" fill="#4B5563">
                          {pt.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {activeTab === 'warranty' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#374151] leading-relaxed">
              <div>
                <h3 className="font-display font-semibold text-base text-[#18212F] mb-2">
                  Official Brand Warranty Assurance
                </h3>
                <p>
                  Every unit shipped by {settings.name} comes factory-sealed with an official brand warranty card and stamped invoice valid at authorized service centers nationwide ({product.warranty}).
                </p>
              </div>
              <div>
                <h3 className="font-display font-semibold text-base text-[#18212F] mb-2">
                  Open-Box Inspection &amp; 7-Day Replacement
                </h3>
                <p>
                  Customers may inspect exterior packaging and model seals upon Cash on Delivery arrival. Transit-damaged or DOA units are replaced promptly within 7 days of delivery.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {product.reviews.length === 0 ? (
                  <p className="text-sm text-[#4B5563]">
                    No written reviews yet for this model. Be the first buyer to share feedback!
                  </p>
                ) : (
                  product.reviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="text-sm font-semibold text-[#18212F]">
                          {rev.author} · <span className="font-normal text-[#4B5563]">{rev.city}</span>
                        </div>
                        <span className="text-xs text-[#6B7280]">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D1D5DB]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-[#374151]">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="lg:col-span-5 p-5 rounded-xl bg-[#F6F8FB] border border-[#E2E7EF] space-y-3.5">
                <h3 className="font-display font-semibold text-base text-[#18212F]">
                  Write a Customer Review
                </h3>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="Your Full Name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E7EF] rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={reviewCity}
                    onChange={(e) => setReviewCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E7EF] rounded-lg"
                  />
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E7EF] rounded-lg"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with cooling, build quality, or delivery..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E7EF] rounded-lg"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
                >
                  Submit Review
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display font-bold text-2xl text-[#18212F] mb-6">
            Related Appliances
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onOpenProduct={(id) => onNavigate({ type: 'product', productId: id })}
                onAddToCart={(p) => onAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
