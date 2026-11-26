import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Store,
  CreditCard,
  Info,
  PackageSearch,
  Phone,
  ArrowLeftRight,
} from 'lucide-react';
import { STORE_INFO } from '../data/catalog';
import { ActiveView } from '../types/store';
import { FacebookIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface HeaderProps {
  activeView: ActiveView;
  cartCount: number;
  compareCount: number;
  onNavigate: (view: ActiveView) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenCompare: () => void;
}

const MARQUEE_ITEMS = [
  'SHAMSHAD ELECTRONICS SINCE 1972',
  '100% GENUINE OFFICIAL BRAND WARRANTY',
  'FREE NATIONWIDE DELIVERY ABOVE RS. 25,000',
  '0% MARKUP BANK EMI PLANS AVAILABLE',
  `ORDER HELPLINE: ${STORE_INFO.phone}`,
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  cartCount,
  compareCount,
  onNavigate,
  onOpenCart,
  onOpenSearch,
  onOpenCompare,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 pb-1 border-b-2 ${
      isActive
        ? 'text-[#0E4478] border-[#0369A1] font-semibold'
        : 'text-[#374151] border-transparent hover:text-[#0E4478] hover:border-[#0E4478]/35'
    }`;

  const handleNavClick = (view: ActiveView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <>
      {/* Continuous Scrolling Marquee Top Bar */}
      <div className="bg-[#092E54] text-white h-8 flex items-center overflow-hidden marquee-wrapper">
        <div className="marquee-track flex items-center gap-8 text-[11px] sm:text-xs font-medium tracking-wide">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-[#38BDF8]" aria-hidden="true">
                ·
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Clean Single-Row Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE2EA] shadow-[0_2px_10px_-4px_rgba(14,68,120,0.08)]">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-16 sm:h-[74px] flex items-center justify-between gap-3 lg:gap-8">
          {/* Zone 1: Larger Standalone Logo (No text beside logo) */}
          <button
            type="button"
            onClick={() => handleNavClick({ type: 'home' })}
            aria-label="Shamshad Electronics Home"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#0E4478] rounded"
          >
            <img
              src={STORE_INFO.logoUrl}
              alt="Shamshad Electronics Since 1972"
              referrerPolicy="no-referrer"
              className="h-12 sm:h-14 md:h-16 w-auto object-contain"
            />
          </button>

          {/* Zone 2: Clean Desktop Navigation (Every icon paired with clear text) */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'catalog' })}
              className={navLinkClass(activeView.type === 'catalog')}
            >
              <Store className="w-4 h-4 text-[#0369A1]" />
              <span>Shop All</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'emi-plans' })}
              className={navLinkClass(activeView.type === 'emi-plans')}
            >
              <CreditCard className="w-4 h-4 text-[#0369A1]" />
              <span>EMI Plans</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'about' })}
              className={navLinkClass(activeView.type === 'about')}
            >
              <Info className="w-4 h-4 text-[#0369A1]" />
              <span>About Us</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'track-order' })}
              className={navLinkClass(activeView.type === 'track-order')}
            >
              <PackageSearch className="w-4 h-4 text-[#0369A1]" />
              <span>Track Order</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'contact' })}
              className={navLinkClass(activeView.type === 'contact')}
            >
              <Phone className="w-4 h-4 text-[#0369A1]" />
              <span>Contact Us</span>
            </button>
          </nav>

          {/* Zone 3: Search, Compare & Cart Actions (All with icon + text) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {compareCount > 0 && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#0369A1]" />
                <span>Compare ({compareCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-medium text-[#374151] bg-[#F3F5F8] hover:bg-[#E8EDF4] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0E4478]" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Cart</span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-4 sm:h-5 px-1 text-[11px] sm:text-xs font-bold bg-[#0369A1] text-white rounded">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#18212F] bg-[#F3F5F8] border border-[#DCE2EA] rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>

        {/* Clean Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#DCE2EA] bg-white px-4 py-3 space-y-1 shadow-lg">
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'home' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <Store className="w-4 h-4 text-[#0369A1]" />
              <span>Home Storefront</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'catalog' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <Store className="w-4 h-4 text-[#0369A1]" />
              <span>Shop All Appliances</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'emi-plans' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <CreditCard className="w-4 h-4 text-[#0369A1]" />
              <span>0% Monthly EMI Plans</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'about' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <Info className="w-4 h-4 text-[#0369A1]" />
              <span>About Us</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'track-order' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <PackageSearch className="w-4 h-4 text-[#0369A1]" />
              <span>Track Your Order</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'contact' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <Phone className="w-4 h-4 text-[#0369A1]" />
              <span>Contact Us</span>
            </button>
            {compareCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCompare();
                }}
                className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#0E4478] hover:bg-[#F3F5F8] rounded-lg"
              >
                <ArrowLeftRight className="w-4 h-4 text-[#0369A1]" />
                <span>Compare Selected ({compareCount})</span>
              </button>
            )}
            <div className="pt-2.5 mt-1 border-t border-[#DCE2EA] flex flex-wrap items-center gap-3 px-2 text-xs font-medium text-[#374151]">
              <a
                href={STORE_INFO.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#F3F5F8] hover:text-[#0E4478]"
              >
                <TikTokIcon className="w-3.5 h-3.5" />
                <span>TikTok</span>
              </a>
              <a
                href={STORE_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#F3F5F8] hover:text-[#1877F2]"
              >
                <FacebookIcon className="w-3.5 h-3.5 text-[#1877F2]" />
                <span>Facebook</span>
              </a>
              <a
                href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#ECFDF5] text-[#0F7A48]"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
