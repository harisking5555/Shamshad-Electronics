import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Truck,
  Banknote,
  Building2,
  Smartphone,
  Copy,
  Check,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/catalog';
import { ActiveView, CartItem, Order, PaymentMethod, StoreSettings } from '../types/store';
import { calculateMonthlyEMI, formatPKR } from '../utils/format';
import { ProductImage } from './ProductImage';

interface CheckoutViewProps {
  items: CartItem[];
  settings: StoreSettings;
  onNavigate: (view: ActiveView) => void;
  onPlaceOrder: (order: Order) => Promise<void> | void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  settings,
  onNavigate,
  onPlaceOrder,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState(PAKISTAN_CITIES[0] || 'Charsadda');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [emiBank, setEmiBank] = useState(settings.partnerBanks[0]?.name || 'Bank Alfalah');
  const [emiMonths, setEmiMonths] = useState(12);

  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [copiedKey, setCopiedKey] = useState<'iban' | 'wallet' | null>(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // Free nationwide delivery across all of Pakistan
  const shippingFee = 0;
  const discount = promoApplied ? Math.round(subtotal * (settings.promoPercent / 100)) : 0;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === settings.promoCode.toUpperCase()) {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError(`Invalid code. Try promo code ${settings.promoCode} for ${settings.promoPercent}% off.`);
    }
  };

  const handleCopy = (value: string, key: 'iban' | 'wallet') => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please enter your full name, mobile number, and complete delivery address.');
      return;
    }
    setFormError('');
    setSubmitting(true);

    const randomCode = Math.floor(1100 + Math.random() * 8800);
    const newOrder: Order = {
      id: `SE-1972-${randomCode}`,
      createdAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      status: 'Confirmed',
      estimatedDelivery:
        deliveryMethod === 'express' ? '24–48 Hours (Free Priority)' : '2–4 Working Days (Free Nationwide)',
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || 'customer@shamshadelectronics.store',
        city,
        address: address.trim(),
        landmark: landmark.trim() || undefined,
      },
      paymentMethod,
      emiBank: paymentMethod === 'emi' ? emiBank : undefined,
      emiMonths: paymentMethod === 'emi' ? emiMonths : undefined,
      deliveryMethod,
      items: [...items],
      subtotal,
      shippingFee,
      discount,
      total,
    };

    try {
      await onPlaceOrder(newOrder);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-[#E2E7EF] rounded-xl p-10">
          <h1 className="font-display font-bold text-2xl text-[#18212F] mb-2">
            Your cart is empty
          </h1>
          <p className="text-sm text-[#4B5563] mb-6">
            Add an appliance to your cart before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'catalog' })}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
          >
            Browse Appliances
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <button
        type="button"
        onClick={() => onNavigate({ type: 'catalog' })}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4478] hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Continue Shopping</span>
      </button>

      <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#18212F] mb-8">
        Checkout &amp; Order Placement
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E7EF] rounded-xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#18212F]">
              01. Customer &amp; Delivery Information
            </h2>

            {formError && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Muhammad Ahmed"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Mobile Number (WhatsApp / Call) *
                </label>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Email Address (for E-Receipt)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  City *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Complete Street Address *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House #, Street #, Mohallah / Bazar / Sector"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Nearest Landmark (Optional)
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near Main Road / Mosque / Market"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg focus:outline-none focus:border-[#0E4478]"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E7EF] rounded-xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#18212F]">
              02. Free Delivery Across All of Pakistan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod('standard')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  deliveryMethod === 'standard'
                    ? 'border-[#0E4478] bg-[#EEF3F8]'
                    : 'border-[#E2E7EF] bg-white hover:bg-[#F6F8FB]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-[#18212F] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#0E4478]" /> Standard Delivery
                  </span>
                  <span className="text-xs font-bold text-[#0F7A48]">FREE</span>
                </div>
                <p className="text-xs text-[#4B5563]">Free nationwide insured dispatch across Pakistan</p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('express')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  deliveryMethod === 'express'
                    ? 'border-[#0E4478] bg-[#EEF3F8]'
                    : 'border-[#E2E7EF] bg-white hover:bg-[#F6F8FB]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-[#18212F] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#0369A1]" /> Priority Dispatch
                  </span>
                  <span className="text-xs font-bold text-[#0F7A48]">FREE</span>
                </div>
                <p className="text-xs text-[#4B5563]">Fast dispatch in Charsadda, Peshawar &amp; major cities</p>
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E2E7EF] rounded-xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#18212F]">
              03. Payment Method
            </h2>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`w-full p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                  paymentMethod === 'cod'
                    ? 'border-[#0E4478] bg-[#EEF3F8]'
                    : 'border-[#E2E7EF] bg-white hover:bg-[#F6F8FB]'
                }`}
              >
                <Banknote className="w-5 h-5 text-[#0F7A48] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#18212F]">Cash on Delivery (COD)</p>
                  <p className="text-xs text-[#4B5563] mt-0.5">
                    Inspect outer seal &amp; appliance on arrival, then pay cash at doorstep.
                  </p>
                </div>
              </button>

              {/* EasyPaisa & JazzCash */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'easypaisa-jazzcash'
                    ? 'border-[#0E4478] bg-[#EEF3F8]'
                    : 'border-[#E2E7EF] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPaymentMethod('easypaisa-jazzcash')}
                  className="w-full p-4 text-left flex items-start gap-3"
                >
                  <Smartphone className="w-5 h-5 text-[#0F7A48] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#18212F]">
                      {settings.walletDetails.services}
                    </p>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Send payment via EasyPaisa or JazzCash under title {settings.walletDetails.accountTitle}.
                    </p>
                  </div>
                </button>
                {paymentMethod === 'easypaisa-jazzcash' && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#E2E7EF]/70 text-xs text-[#18212F] space-y-1.5">
                    <p>
                      <span className="font-semibold">Account Title:</span>{' '}
                      {settings.walletDetails.accountTitle}
                    </p>
                    <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded border border-[#E2E7EF]">
                      <span className="font-mono tabular-nums font-semibold">
                        {settings.walletDetails.services}: {settings.walletDetails.number}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(settings.walletDetails.number, 'wallet')}
                        className="inline-flex items-center gap-1 text-[#0E4478] font-semibold"
                      >
                        {copiedKey === 'wallet' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'wallet' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Faysal Bank Transfer */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'bank-transfer'
                    ? 'border-[#0E4478] bg-[#EEF3F8]'
                    : 'border-[#E2E7EF] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank-transfer')}
                  className="w-full p-4 text-left flex items-start gap-3"
                >
                  <Building2 className="w-5 h-5 text-[#0E4478] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#18212F]">
                      Direct Bank Transfer ({settings.bankTransferDetails.bankName})
                    </p>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Transfer directly via IBFT to {settings.bankTransferDetails.accountTitle} ({settings.bankTransferDetails.branchName}).
                    </p>
                  </div>
                </button>
                {paymentMethod === 'bank-transfer' && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#E2E7EF]/70 text-xs text-[#18212F] space-y-1.5">
                    <p>
                      <span className="font-semibold">Bank:</span> {settings.bankTransferDetails.bankName} ({settings.bankTransferDetails.branchName})
                    </p>
                    <p>
                      <span className="font-semibold">Account Title:</span> {settings.bankTransferDetails.accountTitle}
                    </p>
                    <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded border border-[#E2E7EF]">
                      <span className="font-mono tabular-nums">
                        IBAN: {settings.bankTransferDetails.iban}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(settings.bankTransferDetails.iban, 'iban')}
                        className="inline-flex items-center gap-1 text-[#0E4478] font-semibold"
                      >
                        {copiedKey === 'iban' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'iban' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 0% Bank EMI */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'emi' ? 'border-[#0E4478] bg-[#EEF3F8]' : 'border-[#E2E7EF] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPaymentMethod('emi')}
                  className="w-full p-4 text-left flex items-start gap-3"
                >
                  <CreditCard className="w-5 h-5 text-[#0E4478] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#18212F]">0% Markup Bank Installment Plan (EMI)</p>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Convert total into equal monthly payments via Credit Card (Alfalah, Meezan, MCB, HBL).
                    </p>
                  </div>
                </button>
                {paymentMethod === 'emi' && (
                  <div className="px-4 pb-4 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#E2E7EF]/70">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                        Issuing Bank
                      </label>
                      <select
                        value={emiBank}
                        onChange={(e) => setEmiBank(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E2E7EF] rounded-lg"
                      >
                        {settings.partnerBanks.map((b) => (
                          <option key={b.name} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#374151] mb-1">
                        Installment Tenure
                      </label>
                      <select
                        value={emiMonths}
                        onChange={(e) => setEmiMonths(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E2E7EF] rounded-lg"
                      >
                        {[3, 6, 9, 12].map((m) => (
                          <option key={m} value={m}>
                            {m} Months ({formatPKR(calculateMonthlyEMI(total, m))}/mo)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-[#E2E7EF] rounded-xl p-6 lg:sticky lg:top-24 space-y-5">
          <h2 className="font-display font-bold text-lg text-[#18212F]">
            Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} Items)
          </h2>

          <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                <div className="w-16 h-14 rounded-lg bg-white border border-[#E2E7EF] p-1 flex items-center justify-center overflow-hidden shrink-0">
                  <ProductImage src={item.image} alt={item.title} className="max-w-full max-h-full w-auto h-auto object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#18212F] line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-[#4B5563]">
                    {item.variantLabel} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-xs font-bold text-[#0E4478] tabular-nums shrink-0">
                  {formatPKR(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E2E7EF]">
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder={`Promo code (Try ${settings.promoCode})`}
                className="flex-1 px-3 py-2 text-xs bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg uppercase focus:outline-none focus:border-[#0E4478]"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
              >
                Apply
              </button>
            </div>
            {promoApplied && (
              <p className="text-xs font-medium text-[#0F7A48] mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {settings.promoCode} applied ({settings.promoPercent}% off)
              </p>
            )}
            {promoError && <p className="text-xs text-[#DC2626] mt-1.5">{promoError}</p>}
          </div>

          <div className="pt-4 border-t border-[#E2E7EF] space-y-2 text-sm">
            <div className="flex justify-between text-[#4B5563]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#18212F]">{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4B5563]">
              <span>Delivery Across Pakistan</span>
              <span className="tabular-nums font-semibold text-[#0F7A48]">FREE</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#0F7A48]">
                <span>Promo Discount ({settings.promoCode})</span>
                <span className="tabular-nums font-semibold">-{formatPKR(discount)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-[#E2E7EF] flex items-baseline justify-between">
              <span className="font-display font-bold text-base text-[#18212F]">Total Payable</span>
              <span className="font-display font-bold text-2xl text-[#0E4478] tabular-nums">
                {formatPKR(total)}
              </span>
            </div>
            {paymentMethod === 'emi' && (
              <p className="text-xs font-semibold text-[#0F7A48] text-right tabular-nums">
                {emiMonths} monthly installments of {formatPKR(calculateMonthlyEMI(total, emiMonths))} via {emiBank}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg transition-colors"
          >
            {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-[#4B5563]">
            <ShieldCheck className="w-4 h-4 text-[#0E4478]" />
            <span>Genuine Sealed Stock · Official Brand Warranty</span>
          </div>
        </aside>
      </form>
    </div>
  );
};
