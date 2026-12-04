import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BRAND_LIST } from '../data/catalog';
import { ActiveView } from '../types/store';

interface BrandSliderProps {
  onNavigate: (view: ActiveView) => void;
}

export const BrandSlider: React.FC<BrandSliderProps> = ({ onNavigate }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const container = scrollRef.current;
    if (!container) return;

    const timer = setInterval(() => {
      if (!scrollRef.current) return;
      const el = scrollRef.current;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      if (el.scrollLeft >= maxScroll - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const step = window.innerWidth < 640 ? 200 : 340;
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3200);

    return () => clearInterval(timer);
  }, [paused]);

  const handleStep = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = window.innerWidth < 640 ? 210 : 380;
    const maxScroll = el.scrollWidth - el.clientWidth;

    if (dir === -1 && el.scrollLeft <= 4) {
      el.scrollTo({ left: maxScroll, behavior: 'smooth' });
    } else if (dir === 1 && el.scrollLeft >= maxScroll - 8) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: dir * step, behavior: 'smooth' });
    }
  };

  return (
    <section
      className="max-w-[1280px] mx-auto px-3 sm:px-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-4 sm:p-6 space-y-4">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              Official Partners
            </p>
            <h2 className="font-display font-bold text-lg sm:text-2xl text-[#0E4478]">
              Shop by Brand
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous brands"
              className="p-2 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] text-[#0E4478] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next brands"
              className="p-2 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-[#DCE2EA] text-[#0E4478] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'brands' })}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Horizontal Logo-Only Slider (Smaller on mobile, Larger on laptop) */}
        <div
          ref={scrollRef}
          className="flex items-center gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x py-1"
        >
          {BRAND_LIST.map((brand) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => onNavigate({ type: 'catalog', brand: brand.name })}
              aria-label={brand.name}
              title={brand.name}
              className="group snap-start shrink-0 w-[96px] h-14 sm:w-[148px] sm:h-20 lg:w-[168px] lg:h-24 p-2 sm:p-3.5 rounded-xl bg-white border border-[#DCE2EA] hover:border-[#0369A1] hover:shadow-md transition-all flex items-center justify-center"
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
    </section>
  );
};
