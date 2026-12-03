import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Store,
  CreditCard,
  Info,
  Award,
  Phone,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { ActiveView, StoreSettings } from '../types/store';
import { CategoryIcon, FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface HeaderProps {
  activeView: ActiveView;
  settings: StoreSettings;
  cartCount: number;
  onNavigate: (view: ActiveView) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  settings,
  cartCount,
  onNavigate,
  onOpenCart,
  onOpenSearch,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);

  const navLinkClass = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 pb-1 border-b-2 ${
      isActive
        ? 'text-[#0E4478] border-[#0369A1] font-semibold'
        : 'text-[#374151] border-transparent hover:text-[#0E4478] hover:border-[#0E4478]/35'
    }`;

  const handleNavClick = (view: ActiveView) => {
    setMobileMenuOpen(false);
    setShopDropdownOpen(false);
    setMobileCategoriesOpen(false);
    onNavigate(view);
  };

  const marqueeItems =
    settings.marqueeItems.length > 0
      ? settings.marqueeItems
      : [
          'SHAMSHAD ELECTRONICS SINCE 1972',
          settings.freeDeliveryNote.toUpperCase(),
          `HELPLINE: ${settings.phone}`,
        ];

  return (
    <>
      {/* Continuous Scrolling Marquee Top Bar */}
      <div className="bg-[#092E54] text-white h-8 flex items-center overflow-hidden marquee-wrapper">
        <div className="marquee-track flex items-center gap-8 text-[11px] sm:text-xs font-medium tracking-wide">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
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
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-[74px] sm:h-[86px] flex items-center justify-between gap-3 lg:gap-8">
          {/* Zone 1: Larger Standalone Logo (No text beside logo) */}
          <button
            type="button"
            onClick={() => handleNavClick({ type: 'home' })}
            aria-label={`${settings.name} Home`}
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#0E4478] rounded"
          >
            <img
              src={settings.logoUrl}
              alt={`${settings.name} ${settings.tagline}`}
              referrerPolicy="no-referrer"
              className="h-14 sm:h-16 md:h-[72px] w-auto object-contain"
            />
          </button>

          {/* Zone 2: Clean Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            <div
              className="relative"
              onMouseEnter={() => setShopDropdownOpen(true)}
              onMouseLeave={() => setShopDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => handleNavClick({ type: 'catalog' })}
                aria-haspopup="true"
                aria-expanded={shopDropdownOpen}
                className={navLinkClass(activeView.type === 'catalog')}
              >
                <Store className="w-4 h-4 text-[#0369A1]" />
                <span>Shop All</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#0369A1] transition-transform duration-150 ${
                    shopDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {shopDropdownOpen && (
                <div className="absolute left-0 top-full pt-2.5 z-50 w-72">
                  <div className="bg-white border border-[#DCE2EA] rounded-xl shadow-[0_14px_34px_-10px_rgba(14,68,120,0.22)] py-2 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleNavClick({ type: 'catalog' })}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-bold text-[#0E4478] bg-[#F8FAFC] hover:bg-[#EEF3F8] border-b border-[#E5E9F0] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <CategoryIcon categoryId="all" className="w-4 h-4 text-[#0369A1]" />
                        <span>All Appliances &amp; Categories</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#0369A1]" />
                    </button>
                    <div className="max-h-[360px] overflow-y-auto py-1">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleNavClick({ type: 'catalog', categoryId: cat.id })}
                          className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-[#18212F] hover:bg-[#F3F5F8] hover:text-[#0E4478] transition-colors text-left"
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <CategoryIcon
                              categoryId={cat.id}
                              className="w-4 h-4 text-[#0369A1] shrink-0"
                            />
                            <span className="truncate">{cat.name}</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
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
              onClick={() => handleNavClick({ type: 'brands' })}
              className={navLinkClass(activeView.type === 'brands')}
            >
              <Award className="w-4 h-4 text-[#0369A1]" />
              <span>Brands</span>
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

          {/* Zone 3: Desktop Search + Cart + Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#374151] bg-[#F3F5F8] hover:bg-[#E8EDF4] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4 text-[#0E4478]" />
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
            <div>
              <div className="flex items-center justify-between rounded-lg hover:bg-[#F3F5F8]">
                <button
                  type="button"
                  onClick={() => handleNavClick({ type: 'catalog' })}
                  className="flex items-center gap-2.5 flex-1 text-left px-3 py-2 text-xs font-semibold text-[#18212F]"
                >
                  <Store className="w-4 h-4 text-[#0369A1]" />
                  <span>Shop All Appliances</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                  aria-label="Toggle categories"
                  aria-expanded={mobileCategoriesOpen}
                  className="px-3 py-2 text-[#0E4478]"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileCategoriesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              {mobileCategoriesOpen && (
                <div className="ml-4 pl-3 border-l border-[#DCE2EA] space-y-0.5 py-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleNavClick({ type: 'catalog', categoryId: cat.id })}
                      className="flex items-center gap-2 w-full text-left px-2.5 py-1.5 text-xs font-medium text-[#374151] hover:text-[#0E4478] hover:bg-[#F3F5F8] rounded-md"
                    >
                      <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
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
              onClick={() => handleNavClick({ type: 'brands' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <Award className="w-4 h-4 text-[#0369A1]" />
              <span>Brands</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick({ type: 'contact' })}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 text-xs font-semibold text-[#18212F] hover:bg-[#F3F5F8] rounded-lg"
            >
              <Phone className="w-4 h-4 text-[#0369A1]" />
              <span>Contact Us</span>
            </button>

            <div className="pt-2.5 mt-1 border-t border-[#DCE2EA] flex items-center gap-2.5 px-2">
              <a
                href={settings.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#EEF4FF] text-[#1877F2]"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href={settings.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#FDF2F8] text-[#E1306C]"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              {settings.social.tiktok && (
                <a
                  href={settings.social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#F3F4F6] text-[#111827]"
                >
                  <TikTokIcon className="w-4 h-4" />
                </a>
              )}
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#ECFDF5] text-[#0F7A48]"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
