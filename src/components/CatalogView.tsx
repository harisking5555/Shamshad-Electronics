import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { BRAND_LIST, BRANDS, CATEGORIES } from '../data/catalog';
import { ActiveView, CategoryId, Product } from '../types/store';
import { formatPKR } from '../utils/format';
import { ProductCard } from './ProductCard';
import { CategoryIcon } from './SocialIcons';

interface CatalogViewProps {
  products: Product[];
  initialCategory?: CategoryId;
  initialBrand?: string;
  initialQuery?: string;
  onNavigate: (view: ActiveView) => void;
  onAddToCart: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  initialCategory,
  initialBrand,
  initialQuery,
  onNavigate,
  onAddToCart,
}) => {
  const priceCeiling = useMemo(() => {
    const highest = products.reduce((max, p) => Math.max(max, p.price), 500000);
    return Math.ceil(highest / 50000) * 50000;
  }, [products]);

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(
    initialCategory || 'all'
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [maxPrice, setMaxPrice] = useState<number>(priceCeiling);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  React.useEffect(() => {
    setMaxPrice((prev) => (prev < priceCeiling && prev === 500000 ? priceCeiling : Math.min(prev, priceCeiling)));
  }, [priceCeiling]);

  React.useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  React.useEffect(() => {
    setSelectedBrands(initialBrand ? [initialBrand] : []);
  }, [initialBrand]);

  React.useEffect(() => {
    setSearchQuery(initialQuery || '');
  }, [initialQuery]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrands([]);
    setSearchQuery('');
    setMaxPrice(priceCeiling);
    setInStockOnly(false);
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && !p.inStock) return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  }, [products, selectedCategory, selectedBrands, searchQuery, maxPrice, inStockOnly, sortBy]);

  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);
  const singleSelectedBrand = selectedBrands.length === 1 ? selectedBrands[0] : null;
  const singleBrandLogo = singleSelectedBrand
    ? BRAND_LIST.find((b) => b.name.toLowerCase() === singleSelectedBrand.toLowerCase())?.logo
    : undefined;
  const availableBrands = useMemo(
    () => Array.from(new Set([...BRANDS, ...products.map((p) => p.brand).filter(Boolean)])),
    [products]
  );

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="font-display font-semibold text-sm text-[#18212F] mb-3">Categories</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#0E4478] text-white font-semibold'
                : 'text-[#374151] hover:bg-[#F6F8FB]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CategoryIcon categoryId="all" className="w-3.5 h-3.5 shrink-0" />
              <span>All Categories</span>
            </span>
            <span className="tabular-nums opacity-75">{products.length}</span>
          </button>
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#0E4478] text-white font-semibold'
                    : 'text-[#374151] hover:bg-[#F6F8FB]'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="tabular-nums opacity-75 shrink-0 ml-2">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#E2E7EF]" />

      <div>
        <h3 className="font-display font-semibold text-sm text-[#18212F] mb-3">Brands</h3>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {availableBrands.map((brand) => (
            <label key={brand} className="flex items-center gap-2.5 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="w-4 h-4 accent-[#0E4478] rounded"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-[#E2E7EF]" />

      <div>
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-[#18212F]">Max Price</span>
          <span className="text-[#0E4478] tabular-nums">{formatPKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={20000}
          max={priceCeiling}
          step={10000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#0E4478]"
        />
      </div>

      <div className="border-t border-[#E2E7EF]" />

      <label className="flex items-center gap-2.5 text-xs font-medium text-[#374151] cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="w-4 h-4 accent-[#0E4478] rounded"
        />
        <span>In-Stock Ready for Dispatch</span>
      </label>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 px-4 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-4" aria-label="Breadcrumb">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="hover:text-[#0E4478]"
        >
          Home
        </button>
        {singleSelectedBrand && (
          <>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'brands' })}
              className="hover:text-[#0E4478]"
            >
              Brands
            </button>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#18212F]">
          {singleSelectedBrand
            ? singleSelectedBrand
            : activeCategoryObj
            ? activeCategoryObj.name
            : 'All Appliances'}
        </span>
      </nav>

      <div className="bg-white border border-[#E2E7EF] rounded-xl p-5 sm:p-6 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {singleBrandLogo && (
            <div className="w-24 sm:w-32 h-14 sm:h-16 p-2 bg-white border border-[#DCE2EA] rounded-xl flex items-center justify-center shrink-0">
              <img
                src={singleBrandLogo}
                alt={`${singleSelectedBrand} official appliances Pakistan`}
                title={`${singleSelectedBrand} Authorized Products`}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full w-auto h-auto object-contain"
              />
            </div>
          )}
          <div>
            <h1 className="font-display font-bold text-xl sm:text-3xl text-[#18212F]">
              {singleSelectedBrand
                ? `${singleSelectedBrand} Products`
                : activeCategoryObj
                ? activeCategoryObj.name
                : 'All Electronics & Home Appliances'}
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'Official brand warranty models with transparent PKR pricing & Free Delivery.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {(selectedBrands.length > 0 || selectedCategory !== 'all' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-2 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
            >
              View All Products
            </button>
          )}
          <div className="text-xs sm:text-sm font-semibold text-[#0E4478] tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'Model' : 'Models'}
          </div>
        </div>
      </div>

      {/* Quick Category Pill Strip (Mobile & Desktop 1-Tap Switching) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#0E4478] text-white'
              : 'bg-white text-[#374151] border border-[#DCE2EA] hover:border-[#0E4478]'
          }`}
        >
          <CategoryIcon categoryId="all" className="w-3.5 h-3.5" />
          <span>All ({products.length})</span>
        </button>
        {CATEGORIES.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#0E4478] text-white'
                  : 'bg-white text-[#374151] border border-[#DCE2EA] hover:border-[#0E4478]'
              }`}
            >
              <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5" />
              <span>{cat.shortName}</span>
              <span className="opacity-75 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E2E7EF] rounded-xl p-5 sticky top-24">
          {FilterPanel}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white border border-[#E2E7EF] rounded-xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#18212F] bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#0E4478]" />
                <span>Filters</span>
              </button>
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter results by appliance or keyword..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="catalog-sort" className="text-xs font-medium text-[#6B7280]">
                Sort:
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 text-xs sm:text-sm font-medium bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg text-[#18212F] focus:outline-none focus:border-[#0E4478]"
              >
                <option value="featured">Featured Models</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E2E7EF] rounded-xl p-10 sm:p-12 text-center space-y-4">
              {singleBrandLogo && (
                <div className="w-32 h-16 mx-auto p-2 bg-white border border-[#DCE2EA] rounded-xl flex items-center justify-center">
                  <img
                    src={singleBrandLogo}
                    alt={singleSelectedBrand || ''}
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                  />
                </div>
              )}
              <h2 className="font-display font-semibold text-lg text-[#18212F]">
                {singleSelectedBrand
                  ? `No ${singleSelectedBrand} appliances listed online right now`
                  : 'No appliances match your current filters'}
              </h2>
              <p className="text-sm text-[#4B5563] max-w-md mx-auto">
                {singleSelectedBrand
                  ? `Stock updates daily at our showrooms. Contact us for latest ${singleSelectedBrand} models or view all products.`
                  : 'Try clearing a brand filter or increasing your maximum budget slider.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
                >
                  View All Products
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'brands' })}
                  className="px-5 py-2.5 text-sm font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
                >
                  All Brands
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenProduct={(id) => onNavigate({ type: 'product', productId: id })}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#092E54]/45" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-80 max-w-full bg-white h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E2E7EF]">
              <h2 className="font-display font-bold text-base text-[#18212F]">Filter Appliances</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#4B5563] rounded-lg"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
