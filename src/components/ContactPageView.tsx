import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { STORE_INFO } from '../data/catalog';
import { ActiveView } from '../types/store';
import { FacebookIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface ContactPageViewProps {
  onNavigate: (view: ActiveView) => void;
}

export const ContactPageView: React.FC<ContactPageViewProps> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Product Price & Availability');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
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
              Contact Shamshad Electronics
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5563] mt-2">
              Need bulk pricing, 0% bank installment guidance, or order dispatch updates? Reach our team directly.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Phone / Sales Helpline</p>
                <a
                  href={`tel:${STORE_INFO.phone.replace(/\s+/g, '')}`}
                  className="font-semibold text-[#18212F] hover:text-[#0E4478] tabular-nums"
                >
                  {STORE_INFO.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Email Support</p>
                <a href={`mailto:${STORE_INFO.email}`} className="font-semibold text-[#18212F] hover:text-[#0E4478]">
                  {STORE_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Showroom Address</p>
                <p className="font-medium text-[#18212F]">{STORE_INFO.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280]">Business Hours</p>
                <p className="font-medium text-[#18212F]">{STORE_INFO.hours}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E7EF] flex flex-wrap gap-2.5">
            <a
              href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F7A48] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg hover:bg-[#D1FAE5] transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp Chat</span>
            </a>
            <a
              href={STORE_INFO.social.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#18212F] bg-[#F6F8FB] border border-[#E2E7EF] hover:bg-[#0E4478] hover:text-white rounded-lg transition-colors"
            >
              <TikTokIcon className="w-4 h-4" />
              TikTok
            </a>
            <a
              href={STORE_INFO.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#18212F] bg-[#F6F8FB] border border-[#E2E7EF] hover:bg-[#1877F2] hover:text-white rounded-lg transition-colors"
            >
              <FacebookIcon className="w-4 h-4 text-[#1877F2]" />
              Facebook
            </a>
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
                Thank you for contacting Shamshad Electronics. Our showroom team will call or message you back shortly.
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
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Phone / WhatsApp *</label>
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
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Send Inquiry</span>
              </motion.button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
