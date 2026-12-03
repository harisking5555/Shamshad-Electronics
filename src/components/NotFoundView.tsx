import React from 'react';
import { ArrowLeft, Award, Home, Search, Store } from 'lucide-react';
import { ActiveView } from '../types/store';
import { CATEGORIES } from '../data/catalog';

interface NotFoundViewProps {
  path: string;
  onNavigate: (view: ActiveView) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ path, onNavigate }) => {
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white border border-[#DCE2EA] rounded-2xl p-6 sm:p-10 text-center space-y-5 shadow-sm">
        <p className="inline-block text-xs font-bold uppercase tracking-widest text-[#0369A1] bg-[#EEF4FA] px-3 py-1 rounded-md">
          404 · Page Not Found
        </p>

        <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#0E4478]">
          This page could not be found
        </h1>

        <p className="text-xs sm:text-sm text-[#4B5563] max-w-md mx-auto">
          The address <span className="font-mono text-[#18212F]">{path}</span> does not match an active appliance page or category. Explore our catalog or brands below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'home' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'catalog' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>View All Products</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'brands' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
          >
            <Award className="w-4 h-4" />
            <span>Browse Brands</span>
          </button>
        </div>

        <div className="pt-6 border-t border-[#E5E9F0] text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3 flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#0369A1]" />
            <span>Popular Categories</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate({ type: 'catalog', categoryId: cat.id })}
                className="flex items-center justify-between px-3 py-2 text-xs font-medium text-[#18212F] hover:text-[#0E4478] bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] rounded-lg transition-colors"
              >
                <span className="truncate">{cat.shortName}</span>
                <ArrowLeft className="w-3 h-3 rotate-180 shrink-0 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
