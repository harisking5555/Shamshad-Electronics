import React, { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { CategoryId, Product } from '../types/store';
import { formatPKR } from '../utils/format';
import { ProductImage } from './ProductImage';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (productId: string) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onSubmitSearch: (query: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  products,
  onClose,
  onSelectProduct,
  onSelectCategory,
  onSubmitSearch,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products
        .filter(
          (p) =>
            p.title.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed) ||
            p.categoryName.toLowerCase().includes(trimmed)
        )
        .slice(0, 6)
    : [];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onClose();
    onSubmitSearch(query.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4" role="dialog" aria-modal="true" aria-label="Search Appliances">
      <div className="fixed inset-0 bg-[#092E54]/50 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl bg-white rounded-xl border border-[#E2E7EF] shadow-2xl overflow-hidden">
        <form onSubmit={handleFormSubmit} className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E2E7EF]">
          <Search className="w-5 h-5 text-[#0E4478] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by appliance, brand, or category (e.g. Gree, 4K QLED, Samsung)..."
            className="flex-1 text-sm sm:text-base text-[#18212F] placeholder:text-[#6B7280] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-[#6B7280] hover:text-[#18212F] px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#4B5563] hover:bg-[#F6F8FB] rounded-lg"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </form>

        <div className="max-h-[65vh] overflow-y-auto p-5">
          {!trimmed ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
                Popular Categories
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectCategory(cat.id);
                    }}
                    className="text-left px-3 py-2.5 rounded-lg bg-[#F6F8FB] hover:bg-[#EEF3F8] border border-[#E2E7EF] text-xs font-semibold text-[#18212F] hover:text-[#0E4478] transition-colors"
                  >
                    {cat.shortName}
                  </button>
                ))}
              </div>
            </div>
          ) : matches.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-[#18212F]">
                No exact matches found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                Try searching for Gree, Dawlance, Haier, TCL, Samsung, Refrigerator, or Air Fryer.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Matching Appliances
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSubmitSearch(query.trim());
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline"
                >
                  <span>View all results</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {matches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(p.id);
                  }}
                  className="w-full flex items-center gap-3.5 p-2.5 rounded-lg hover:bg-[#F6F8FB] transition-colors text-left"
                >
                  <div className="w-14 h-12 rounded-md bg-white border border-[#E2E7EF] p-1 flex items-center justify-center overflow-hidden shrink-0">
                    <ProductImage src={p.image} alt={p.title} className="max-w-full max-h-full w-auto h-auto object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#0E4478] uppercase tracking-wider">
                      {p.brand} · {p.categoryName}
                    </p>
                    <p className="text-sm font-semibold text-[#18212F] truncate">{p.title}</p>
                  </div>
                  <p className="text-sm font-bold text-[#0E4478] tabular-nums shrink-0">
                    {formatPKR(p.price)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
