import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  CreditCard,
  TrendingDown,
  Truck,
  SlidersHorizontal,
  Star,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Send,
  Tv,
  Wind,
  Snowflake,
  Waves,
  Search,
  Sparkles,
  Utensils,
  Droplets,
  Fan,
  Speaker,
  Award,
  Clock,
} from 'lucide-react';
import { BRANDS, CATEGORIES, STORE_FAQS, STORE_TESTIMONIALS } from '../data/catalog';
import { ActiveView, CategoryId, CustomerInquiry, HeroSlide, Product, StoreSettings } from '../types/store';
import { formatPKR } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';
import { GuideType } from './BuyingGuideModal';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon, CategoryIcon } from './SocialIcons';

interface HomeViewProps {
  products: Product[];
  settings: StoreSettings;
  onNavigate: (view: ActiveView) => void;
  onAddToCart: (product: Product) => void;
  onOpenGuide: (guide: GuideType) => void;
  onSubmitInquiry: (inquiry: CustomerInquiry) => Promise<void>;
}

type HomeTab =
  | 'featured'
  | 'air-conditioners'
  | 'refrigerators'
  | 'led-tvs'
  | 'washing-machines'
  | 'kitchen-appliances'
  | 'water-dispensers'
  | 'air-coolers'
  | 'home-audio';

const resolveSlideTargetView = (targetViewType: HeroSlide['targetViewType']): ActiveView => {
  if (targetViewType === 'emi-plans') return { type: 'emi-plans' };
  if (targetViewType === 'air-conditioners') {
    return { type: 'catalog', categoryId: 'air-conditioners' };
  }
  return { type: 'catalog' };
};

const HOME_TABS: {
  id: HomeTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'featured', label: 'Best Sellers', icon: Sparkles },
  { id: 'air-conditioners', label: 'Air Conditioners', icon: Wind },
  { id: 'refrigerators', label: 'Refrigerators', icon: Snowflake },
  { id: 'led-tvs', label: 'LED TVs', icon: Tv },
  { id: 'washing-machines', label: 'Washers', icon: Waves },
  { id: 'kitchen-appliances', label: 'Kitchen', icon: Utensils },
  { id: 'water-dispensers', label: 'Dispensers', icon: Droplets },
  { id: 'air-coolers', label: 'Air Coolers', icon: Fan },
  { id: 'home-audio', label: 'Audio', icon: Speaker },
];

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  settings,
  onNavigate,
  onAddToCart,
  onOpenGuide,
  onSubmitInquiry,
}) => {
  const heroSlides = settings.heroSlides.length > 0 ? settings.heroSlides : [];
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroSearch, setHeroSearch] = useState('');
  const [activeTab, setActiveTab] = useState<HomeTab>('featured');
  const [testimonialSlide, setTestimonialSlide] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(STORE_FAQS[0]?.id || null);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  const slideCount = heroSlides.length || 1;
  const safeActiveSlide = activeSlide % slideCount;

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const testimonialPages = Math.ceil(STORE_TESTIMONIALS.length / 2);
  useEffect(() => {
    if (testimonialPaused) return;
    const timer = setInterval(() => {
      setTestimonialSlide((prev) => (prev + 1) % testimonialPages);
    }, 5500);
    return () => clearInterval(timer);
  }, [testimonialPaused, testimonialPages]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (!q) {
      onNavigate({ type: 'catalog' });
      return;
    }
    onNavigate({ type: 'catalog', query: q });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !contactMessage.trim()) return;
    setContactSubmitting(true);
    try {
      await onSubmitInquiry({
        id: `INQ-${Date.now()}`,
        name: contactName.trim(),
        phone: contactPhone.trim(),
        subject: 'Home Page Quick Inquiry',
        message: contactMessage.trim(),
        createdAt: new Date().toLocaleDateString('en-PK', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
      setContactSent(true);
      setContactName('');
      setContactPhone('');
      setContactMessage('');
    } finally {
      setContactSubmitting(false);
    }
  };

  const tabProducts =
    activeTab === 'featured'
      ? products.filter((p) => p.isFeatured).slice(0, 8)
      : products.filter((p) => p.categoryId === activeTab);

  const currentSlide = heroSlides[safeActiveSlide] || {
    id: 'fallback',
    eyebrow: `Official Authorized Retailer · Since ${settings.foundedYear}`,
    title: 'Genuine Home Appliances Built for Everyday Comfort',
    subtitle: settings.aboutSummary,
    priceNote: 'Split ACs Starting Rs. 129,900',
    badge: settings.freeDeliveryNote,
    image: settings.heroImage,
    ctaLabel: 'Shop All Appliances',
    targetViewType: 'catalog' as const,
  };
  const visibleTestimonials = STORE_TESTIMONIALS.slice(
    testimonialSlide * 2,
    testimonialSlide * 2 + 2
  );

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* 1. Clean Split Hero Campaign Slider + Value Strip */}
      <section
        className="bg-white border-b border-[#DCE2EA]"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 pt-5 sm:pt-8 pb-6 sm:pb-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left Copy & Search */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{currentSlide.eyebrow}</span>
              </div>

              <h1 className="font-display font-bold text-2xl sm:text-4xl lg:text-[42px] text-[#18212F] leading-[1.14] text-balance">
                {currentSlide.title}
              </h1>

              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed max-w-lg line-clamp-2">
                {currentSlide.subtitle}
              </p>

              {/* Inline Search Bar */}
              <form onSubmit={handleHeroSearch} className="flex items-stretch gap-2 pt-1 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search Gree AC, Dawlance Fridge, 4K TV..."
                    className="w-full pl-9 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg text-[#18212F] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0E4478]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(resolveSlideTargetView(currentSlide.targetViewType))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'emi-plans' })}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
                >
                  <CreditCard className="w-4 h-4 text-[#0369A1]" />
                  <span>0% EMI Plans</span>
                </button>
              </div>

              {/* Slider Navigation Controls (Always Icon + Text) */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0F3F7]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + slideCount) % slideCount
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0E4478] bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] rounded-md transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <div className="flex items-center gap-1.5 px-1">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          safeActiveSlide === idx ? 'w-6 bg-[#0369A1]' : 'w-2 bg-[#CBD5E1]'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((prev) => (prev + 1) % slideCount)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0E4478] bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] rounded-md transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-xs font-semibold text-[#0F7A48] tabular-nums">
                  {currentSlide.priceNote}
                </span>
              </div>
            </div>

            {/* Right Clean Un-obscured Product Showcase Image */}
            <div className="lg:col-span-6">
              <div className="relative rounded-xl overflow-hidden border border-[#DCE2EA] bg-[#F8FAFC] aspect-[16/10] sm:aspect-[16/11] shadow-sm">
                <ProductImage
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  className="w-full h-full object-cover object-center transition-opacity duration-300"
                />
                <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm border border-[#DCE2EA] rounded-lg px-3 py-1.5 shadow-sm inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F7A48] shrink-0" />
                  <span className="text-[11px] sm:text-xs font-semibold text-[#18212F]">
                    {currentSlide.badge}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Store Assurance Strip */}
          <div className="mt-6 pt-5 border-t border-[#E5E9F0] grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { icon: ShieldCheck, title: 'Genuine Warranty', desc: 'Official sealed stock' },
              { icon: CreditCard, title: '0% Bank EMI', desc: '3 to 12 months plans' },
              { icon: TrendingDown, title: 'Daily Rates', desc: 'Transparent market pricing' },
              { icon: Truck, title: 'Free Delivery', desc: 'All across Pakistan' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E9F0]"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white border border-[#DCE2EA] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#0369A1]" />
                  </div>
                  <div>
                    <h2 className="font-display font-semibold text-xs sm:text-sm text-[#18212F]">
                      {item.title}
                    </h2>
                    <p className="text-[10px] sm:text-xs text-[#6B7280] mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (All 8 Categories — Clean Retail Cards) */}
      <section id="categories-section" className="max-w-[1280px] mx-auto px-3 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-1">
              Complete Appliance Departments
            </p>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0E4478]">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'catalog' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0E4478] bg-white border border-[#DCE2EA] hover:border-[#0E4478] rounded-lg transition-colors shrink-0"
          >
            <span>All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {CATEGORIES.map((category) => {
            const catProducts = products.filter((p) => p.categoryId === category.id);
            const liveCount = catProducts.length;
            const liveMinPrice =
              liveCount > 0
                ? Math.min(...catProducts.map((p) => p.price))
                : category.startingPrice;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onNavigate({ type: 'catalog', categoryId: category.id })}
                className="group bg-white border border-[#DCE2EA] rounded-xl overflow-hidden text-left hover:border-[#0369A1] hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#F8FAFC] overflow-hidden border-b border-[#E5E9F0]">
                  <ProductImage
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/95 backdrop-blur-sm border border-[#DCE2EA] text-[10px] sm:text-[11px] font-bold text-[#0E4478] shadow-sm">
                    <CategoryIcon categoryId={category.id} className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0369A1]" />
                    <span>{liveCount} {liveCount === 1 ? 'Model' : 'Models'}</span>
                  </span>
                </div>
                <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                  <h3 className="font-display font-semibold text-xs sm:text-base text-[#18212F] group-hover:text-[#0E4478] line-clamp-1">
                    {category.name}
                  </h3>
                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#F0F3F7] text-[10px] sm:text-xs">
                    <span className="font-semibold text-[#0E4478] tabular-nums truncate">
                      From {formatPKR(liveMinPrice)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#0369A1] shrink-0">
                      <span>Explore</span>
                      <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Today's Best Prices (Strictly 2 per row on mobile, 3-4 on desktop) */}
      <section className="max-w-[1280px] mx-auto px-3 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-1">
              Transparent Daily Showroom Rates
            </p>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0E4478]">
              Today&rsquo;s Best Prices
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {HOME_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] sm:text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#0E4478] text-white'
                      : 'bg-white text-[#374151] border border-[#DCE2EA] hover:border-[#0E4478]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {tabProducts.length === 0 ? (
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-8 text-center">
            <p className="text-sm text-[#4B5563] mb-3">
              No appliances currently listed in this tab.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'catalog' })}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0E4478] rounded-lg"
            >
              Browse All Appliances
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {tabProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenProduct={(id) => onNavigate({ type: 'product', productId: id })}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() =>
              onNavigate(
                activeTab === 'featured'
                  ? { type: 'catalog' }
                  : { type: 'catalog', categoryId: activeTab as CategoryId }
              )
            }
            className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
          >
            <span>View Full Appliance Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. Authorized Brands + Interactive Buying Calculators */}
      <section className="max-w-[1280px] mx-auto px-3 sm:px-6">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-8 space-y-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#0E4478]">
                  Authorized Brand Partners
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Click any brand to filter official warranty models
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F7A48] bg-[#ECFDF5] px-3 py-1 rounded-md border border-[#A7F3D0]">
                <Award className="w-3.5 h-3.5" />
                <span>Direct Brand Distributors</span>
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
              {BRANDS.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => onNavigate({ type: 'catalog', brand })}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] hover:bg-[#0E4478] text-xs sm:text-sm font-display font-bold text-[#18212F] hover:text-white transition-colors"
                >
                  <span>{brand}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E5E9F0] pt-6">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal className="w-4 h-4 text-[#0369A1]" />
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#0E4478]">
                Appliance Buying Calculators
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {(
                [
                  {
                    type: 'ac',
                    title: 'AC Size Finder',
                    desc: '1.0, 1.5, or 2.0 Ton by room sq. ft.',
                    icon: Wind,
                  },
                  {
                    type: 'fridge',
                    title: 'Fridge Capacity Guide',
                    desc: 'Cu. Ft. size by family members',
                    icon: Snowflake,
                  },
                  {
                    type: 'washer',
                    title: 'Auto vs Top Washer',
                    desc: 'Compare Front-Load & Top-Load',
                    icon: Waves,
                  },
                  {
                    type: 'tv',
                    title: 'TV Distance Guide',
                    desc: '43", 55", or 65" by room distance',
                    icon: Tv,
                  },
                ] as {
                  type: GuideType;
                  title: string;
                  desc: string;
                  icon: React.FC<{ className?: string }>;
                }[]
              ).map((guide) => {
                const Icon = guide.icon;
                return (
                  <button
                    key={guide.type}
                    type="button"
                    onClick={() => onOpenGuide(guide.type)}
                    className="p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] text-left transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[#0E4478] font-display font-semibold text-xs sm:text-sm mb-1">
                        <Icon className="w-4 h-4 text-[#0369A1] shrink-0" />
                        <span>{guide.title}</span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#4B5563]">{guide.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0369A1] mt-2.5">
                      <span>Open Guide</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. About Shamshad Electronics */}
      <section id="about-section" className="max-w-[1280px] mx-auto px-3 sm:px-6">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              About {settings.name} · Since {settings.foundedYear}
            </p>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-[#18212F] leading-snug">
              {settings.aboutHeadline}
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              {settings.aboutSummary}
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ type: 'about' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'track-order' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
              >
                <Truck className="w-4 h-4 text-[#0369A1]" />
                <span>Track Order</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { val: String(settings.foundedYear), lbl: 'Year Established' },
              { val: `${settings.branches.length} Branches`, lbl: 'Charsadda Showrooms' },
              { val: '0% EMI', lbl: 'Partner Banks' },
              { val: 'Free', lbl: 'All-Pakistan Delivery' },
            ].map((s) => (
              <div key={s.lbl} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA]">
                <p className="font-display font-bold text-lg sm:text-2xl text-[#0E4478] tabular-nums">
                  {s.val}
                </p>
                <p className="text-[11px] sm:text-xs text-[#4B5563] mt-0.5">{s.lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Sliding Customer Testimonials (Prev/Next with Icon + Text) */}
      <section
        id="testimonials-section"
        className="max-w-[1280px] mx-auto px-3 sm:px-6"
        onMouseEnter={() => setTestimonialPaused(true)}
        onMouseLeave={() => setTestimonialPaused(false)}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-0.5">
              Verified Buyer Feedback
            </p>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0E4478]">
              Customer Reviews
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setTestimonialSlide((prev) => (prev - 1 + testimonialPages) % testimonialPages)
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#DCE2EA] hover:border-[#0E4478] text-[#0E4478] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setTestimonialSlide((prev) => (prev + 1) % testimonialPages)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#DCE2EA] hover:border-[#0E4478] text-[#0E4478] transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleTestimonials.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-0.5 mb-2.5">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed mb-4">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-[#F0F3F7] flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-[#18212F]">{item.name}</span>
                  <span className="text-[#6B7280]"> · {item.city}</span>
                  <p className="text-[11px] font-medium text-[#0369A1] mt-0.5">
                    {item.productPurchased}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#0F7A48] inline-flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified Buyer</span>
                </span>
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          {Array.from({ length: testimonialPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setTestimonialSlide(idx)}
              aria-label={`Review page ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                testimonialSlide === idx ? 'w-6 bg-[#0E4478]' : 'w-2 bg-[#CBD5E1]'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 7. FAQs Section */}
      <section id="faqs-section" className="max-w-[1280px] mx-auto px-3 sm:px-6">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-8">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-1">
            Common Buyer Questions
          </p>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0E4478] mb-5">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#E5E9F0]">
            {STORE_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display font-semibold text-xs sm:text-base text-[#18212F]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#0E4478] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed pt-2.5 pr-6">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Contact Us Section */}
      <section id="contact-section" className="max-w-[1280px] mx-auto px-3 sm:px-6">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0E4478]">
                Contact &amp; Branches
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                Visit our showrooms or message us for pricing &amp; availability.
              </p>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-[#374151]">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#0369A1] shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`}
                  className="font-semibold text-[#18212F] hover:text-[#0E4478] tabular-nums"
                >
                  {settings.phone}
                </a>
                <span className="text-[11px] text-[#6B7280]">(EasyPaisa / JazzCash)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#0369A1] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#0E4478]">
                  {settings.email}
                </a>
              </div>
              {settings.branches.map((branch) => (
                <div key={branch.id} className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0369A1] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0E4478] text-xs">{branch.name}</p>
                    <p className="text-xs text-[#374151]">{branch.address}</p>
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#0369A1] mt-0.5 shrink-0" />
                <span>{settings.hours}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F7A48] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={settings.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1877F2] bg-[#EEF4FF] border border-[#BFDBFE] hover:bg-[#1877F2] hover:text-white rounded-lg transition-colors"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </a>
              <a
                href={settings.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#E1306C] bg-[#FDF2F8] border border-[#FBCFE8] hover:bg-[#E1306C] hover:text-white rounded-lg transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
              {settings.social.tiktok && (
                <a
                  href={settings.social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#111827] bg-[#F3F4F6] border border-[#D1D5DB] hover:bg-[#111827] hover:text-white rounded-lg transition-colors"
                >
                  <TikTokIcon className="w-3.5 h-3.5" />
                  <span>TikTok</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            {contactSent ? (
              <div className="p-6 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-2.5">
                <div className="flex items-center gap-2 text-[#0F7A48] font-display font-bold text-base">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Inquiry Sent</span>
                </div>
                <p className="text-xs sm:text-sm text-[#374151]">
                  Thank you! Our team will respond shortly on your provided phone number.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0E4478] rounded-lg"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleContactSubmit}
                className="space-y-3.5 bg-[#F8FAFC] border border-[#DCE2EA] rounded-xl p-4 sm:p-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#0E4478]"
                  />
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Phone / WhatsApp *"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#0E4478] tabular-nums"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Write appliance model or question..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#0E4478]"
                />
                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
