import React from 'react';
import { Phone, Mail, MapPin, Clock, ChevronRight } from 'lucide-react';
import { CATEGORIES, STORE_INFO } from '../data/catalog';
import { ActiveView } from '../types/store';
import { FacebookIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  onNavigate: (view: ActiveView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-white border-t border-[#DCE2EA] text-[#18212F] mt-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Column 1: Heritage & Social Icons with Text */}
          <div>
            <div className="mb-4">
              <img
                src={STORE_INFO.logoUrl}
                alt="Shamshad Electronics Since 1972"
                referrerPolicy="no-referrer"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </div>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed mb-5">
              Trusted electronics and home appliance retailer since 1972. 100% genuine sealed products backed by official brand warranties, transparent pricing, and nationwide delivery.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={STORE_INFO.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#F3F5F8] hover:bg-[#0E4478] text-[#18212F] hover:text-white border border-[#DCE2EA] hover:border-[#0E4478] rounded-lg transition-colors whitespace-nowrap"
              >
                <TikTokIcon className="w-3.5 h-3.5" />
                <span>TikTok</span>
              </a>
              <a
                href={STORE_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#F3F5F8] hover:bg-[#1877F2] text-[#18212F] hover:text-white border border-[#DCE2EA] hover:border-[#1877F2] rounded-lg transition-colors whitespace-nowrap"
              >
                <FacebookIcon className="w-3.5 h-3.5 text-[#1877F2]" />
                <span>Facebook</span>
              </a>
              <a
                href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#ECFDF5] hover:bg-[#0F7A48] text-[#0F7A48] hover:text-white border border-[#A7F3D0] rounded-lg transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="font-display font-bold text-base text-[#0E4478] mb-4">
              Appliance Categories
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#4B5563]">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'catalog', categoryId: cat.id })}
                    className="inline-flex items-center gap-1.5 hover:text-[#0E4478] transition-colors text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                    <span>{cat.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Separate Store Pages */}
          <div>
            <h3 className="font-display font-bold text-base text-[#0E4478] mb-4">
              Store Pages &amp; Services
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#4B5563]">
              {[
                { label: 'Browse Full Catalog', view: { type: 'catalog' } as ActiveView },
                { label: '0% Markup Bank EMI Plans', view: { type: 'emi-plans' } as ActiveView },
                { label: 'About Shamshad Electronics', view: { type: 'about' } as ActiveView },
                { label: 'Track Your Order', view: { type: 'track-order' } as ActiveView },
                { label: 'Contact Us & Showrooms', view: { type: 'contact' } as ActiveView },
                { label: 'Shopping Cart & Checkout', view: { type: 'checkout' } as ActiveView },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.view)}
                    className="inline-flex items-center gap-1.5 hover:text-[#0E4478] transition-colors text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Bank Info */}
          <div>
            <h3 className="font-display font-bold text-base text-[#0E4478] mb-4">
              Showroom &amp; Support
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#4B5563]">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <div>
                  <a
                    href={`tel:${STORE_INFO.phone.replace(/\s+/g, '')}`}
                    className="font-semibold text-[#18212F] hover:text-[#0E4478] tabular-nums"
                  >
                    {STORE_INFO.phone}
                  </a>
                  <p className="text-[11px] text-[#6B7280]">Sales &amp; Order Helpline</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <a href={`mailto:${STORE_INFO.email}`} className="hover:text-[#0E4478]">
                  {STORE_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <span>{STORE_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <span>{STORE_INFO.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E9F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
          <p>© {new Date().getFullYear()} Shamshad Electronics (Since 1972). All rights reserved.</p>
          <p>Cash on Delivery · Direct Bank Transfer · 0% Bank EMI Installments</p>
        </div>
      </div>
    </footer>
  );
};
