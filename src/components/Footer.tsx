import React from 'react';
import { Phone, Mail, MapPin, Clock, ChevronRight, Lock } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { ActiveView, StoreSettings } from '../types/store';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (view: ActiveView) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  return (
    <footer className="bg-white border-t border-[#DCE2EA] text-[#18212F] mt-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Column 1: Heritage & Social Icons ONLY (no text labels beside social icons) */}
          <div>
            <div className="mb-4">
              <img
                src={settings.logoUrl}
                alt={`${settings.name} ${settings.tagline}`}
                referrerPolicy="no-referrer"
                className="h-16 sm:h-20 w-auto object-contain"
              />
            </div>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed mb-5">
              Authorized electronics retailer since {settings.foundedYear}. Official warranty &amp; {settings.freeDeliveryNote}.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href={settings.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-[#EEF4FF] hover:bg-[#1877F2] text-[#1877F2] hover:text-white border border-[#BFDBFE] hover:border-[#1877F2] transition-all"
              >
                <FacebookIcon className="w-5 h-5" />
              </a>
              <a
                href={settings.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-[#FDF2F8] hover:bg-[#E1306C] text-[#E1306C] hover:text-white border border-[#FBCFE8] hover:border-[#E1306C] transition-all"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
              {settings.social.tiktok && (
                <a
                  href={settings.social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-[#F3F4F6] hover:bg-[#111827] text-[#111827] hover:text-white border border-[#D1D5DB] hover:border-[#111827] transition-all"
                >
                  <TikTokIcon className="w-5 h-5" />
                </a>
              )}
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-[#ECFDF5] hover:bg-[#0F7A48] text-[#0F7A48] hover:text-white border border-[#A7F3D0] hover:border-[#0F7A48] transition-all"
              >
                <WhatsAppIcon className="w-5 h-5" />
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

          {/* Column 3: Store Pages + Admin Button */}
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
                { label: 'Contact Us & Branches', view: { type: 'contact' } as ActiveView },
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

            {/* Dedicated Admin Access Button inside Footer */}
            <div className="pt-4 mt-4 border-t border-[#E5E9F0]">
              <button
                type="button"
                onClick={() => onNavigate({ type: 'admin' })}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#0E4478] hover:text-white border border-[#DCE2EA] rounded-lg transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>
            </div>
          </div>

          {/* Column 4: Two Branches & Payment Details */}
          <div>
            <h3 className="font-display font-bold text-base text-[#0E4478] mb-4">
              Branches &amp; Support
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#4B5563]">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <div>
                  <a
                    href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`}
                    className="font-semibold text-[#18212F] hover:text-[#0E4478] tabular-nums"
                  >
                    {settings.phone}
                  </a>
                  <p className="text-[11px] text-[#6B7280]">Call / WhatsApp / EasyPaisa / JazzCash</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#0E4478] break-all">
                  {settings.email}
                </a>
              </li>
              {settings.branches.map((branch) => (
                <li key={branch.id} className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#18212F] text-xs">{branch.name}</p>
                    <p className="text-[11px] text-[#4B5563]">{branch.address}</p>
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
                <span className="text-xs">{settings.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E9F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
          <p>
            © {new Date().getFullYear()} {settings.name} ({settings.tagline}). All rights reserved.
          </p>
          <p>
            {settings.freeDeliveryNote} · {settings.bankTransferDetails.bankName} · {settings.walletDetails.services}
          </p>
        </div>
      </div>
    </footer>
  );
};
