import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2, Send, Building2, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { ActiveView, CustomerInquiry, StoreSettings } from '../types/store';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface ContactPageViewProps {
  settings: StoreSettings;
  onNavigate: (view: ActiveView) => void;
  onSubmitInquiry: (inquiry: CustomerInquiry) => Promise<void>;
}

export const ContactPageView: React.FC<ContactPageViewProps> = ({
  settings,
  onNavigate,
  onSubmitInquiry,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Product Price & Availability');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitInquiry({
        id: `INQ-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        subject,
        message: message.trim(),
        createdAt: new Date().toLocaleDateString('en-PK', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <nav className="flex items-center gap-2 text-xs text-[#6B7280]" aria-label="Breadcrumb">
        <button type="button" onClick={() => onNavigate({ type: 'home' })} className="hover:text-[#0E4478]">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#18212F]">Contact Us</span>
      </nav>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Details */}
        <div className="lg:col-span-5 bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] mb-1">
              Sales &amp; Support Desk
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#18212F]">
              Contact {settings.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5563] mt-2">
              Need bulk pricing, 0% bank installment guidance, or order dispatch updates? Visit either of our two branches or reach our team directly.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Phone / EasyPaisa / JazzCash</p>
                <a
                  href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`}
                  className="font-semibold text-[#18212F] hover:text-[#0E4478] tabular-nums"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Email Support</p>
                <a href={`mailto:${settings.email}`} className="font-semibold text-[#18212F] hover:text-[#0E4478]">
                  {settings.email}
                </a>
              </div>
            </div>

            {settings.branches.map((branch) => (
              <div key={branch.id} className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#0E4478]">{branch.name}</p>
                  <p className="font-medium text-[#18212F] text-xs sm:text-sm">{branch.address}</p>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Business Hours</p>
                <p className="font-medium text-[#18212F]">{settings.hours}</p>
              </div>
            </div>
          </div>

          {/* Payment Accounts Summary */}
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE2EA] space-y-2.5 text-xs">
            <p className="font-display font-bold text-[#0E4478] uppercase tracking-wider text-[11px]">
              Official Payment Accounts ({settings.bankTransferDetails.accountTitle})
            </p>
            <div className="flex items-start gap-2">
              <Building2 className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18212F]">
                  {settings.bankTransferDetails.bankName} ({settings.bankTransferDetails.branchName})
                </p>
                <p className="font-mono text-[11px] text-[#374151] select-all">
                  IBAN: {settings.bankTransferDetails.iban}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Smartphone className="w-4 h-4 text-[#0F7A48] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18212F]">
                  {settings.walletDetails.services}
                </p>
                <p className="font-mono text-[11px] text-[#374151] select-all">
                  {settings.walletDetails.number} · Title: {settings.walletDetails.accountTitle}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#0F7A48] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#0F7A48] hover:text-white transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
            </a>
            <a
              href={settings.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#1877F2] bg-[#EEF4FF] border border-[#BFDBFE] hover:bg-[#1877F2] hover:text-white transition-colors"
            >
              <FacebookIcon className="w-5 h-5" />
            </a>
            <a
              href={settings.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#E1306C] bg-[#FDF2F8] border border-[#FBCFE8] hover:bg-[#E1306C] hover:text-white transition-colors"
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
                className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#111827] bg-[#F3F4F6] border border-[#D1D5DB] hover:bg-[#111827] hover:text-white transition-colors"
              >
                <TikTokIcon className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>

        {/* Right Inquiry Form */}
        <div className="lg:col-span-7 bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-8">
          <h2 className="font-display font-bold text-xl text-[#18212F] mb-1">
            Send Us a Message
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5563] mb-6">
            Share the appliance model or question you have in mind and our advisor will respond shortly.
          </p>

          {submitted ? (
            <div className="p-6 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-2">
              <div className="flex items-center gap-2 text-[#0F7A48] font-display font-bold text-base">
                <CheckCircle2 className="w-5 h-5" />
                <span>Inquiry Received!</span>
              </div>
              <p className="text-xs sm:text-sm text-[#374151]">
                Thank you for contacting {settings.name}. Our showroom team will call or message you back shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#0E4478] rounded-lg"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                >
                  <option>Product Price &amp; Availability</option>
                  <option>0% Bank EMI Installments</option>
                  <option>Corporate / Bulk Order Quote</option>
                  <option>Warranty &amp; Order Support</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your appliance model, city, or question..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                />
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
              </motion.button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
