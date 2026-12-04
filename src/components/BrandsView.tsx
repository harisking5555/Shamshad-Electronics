import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_LIST } from '../data/catalog';
import { ActiveView } from '../types/store';

interface BrandsViewProps {
  onNavigate: (view: ActiveView) => void;
}

export const BrandsView: React.FC<BrandsViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6">
      <nav className="flex items-center gap-2 text-xs text-[#6B7280]" aria-label="Breadcrumb">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="hover:text-[#0E4478]"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#18212F]">Brands</span>
      </nav>

      <div className="bg-white border border-[#DCE2EA] rounded-xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-1">
            Authorized Brand Partners
          </p>
          <h1 className="font-display font-bold text-xl sm:text-3xl text-[#0E4478]">
            Shop by Brand ({BRAND_LIST.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'catalog' })}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors shrink-0"
        >
          <span>View All Products</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Logo-Only Grid (No brand text labels under logos) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
        {BRAND_LIST.map((brand) => (
          <button
            key={brand.name}
            type="button"
            onClick={() => onNavigate({ type: 'catalog', brand: brand.name })}
            aria-label={brand.name}
            title={brand.name}
            className="group bg-white border border-[#DCE2EA] hover:border-[#0369A1] hover:shadow-md rounded-xl h-20 sm:h-24 lg:h-28 p-3 sm:p-4 flex items-center justify-center transition-all"
          >
            <img
              src={brand.logo}
              alt={`${brand.name} official appliances Pakistan`}
              title={`${brand.name} Appliances - Shamshad Electronics`}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg transition-transform duration-200 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
    </div>
  );
};
