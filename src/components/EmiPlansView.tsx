import React, { useState } from 'react';
import { CreditCard, Check, ArrowRight } from 'lucide-react';
import { ActiveView, Product, StoreSettings } from '../types/store';
import { calculateMonthlyEMI, formatPKR } from '../utils/format';

interface EmiPlansViewProps {
  products: Product[];
  settings: StoreSettings;
  onNavigate: (view: ActiveView) => void;
}

export const EmiPlansView: React.FC<EmiPlansViewProps> = ({ products, settings, onNavigate }) => {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [selectedMonths, setSelectedMonths] = useState(12);
  const [selectedBank, setSelectedBank] = useState(settings.partnerBanks[0]?.name || 'Bank Alfalah');

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];
  const monthlyPayment = selectedProduct
    ? calculateMonthlyEMI(selectedProduct.price, selectedMonths)
    : 0;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Header Banner */}
      <div className="bg-[#0E4478] text-white rounded-xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
            Zero Down-Payment Installments
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-balance">
            Take It Home Today. Pay Monthly at 0% Markup.
          </h1>
          <p className="text-sm sm:text-base text-[#CBD5E1] max-w-2xl leading-relaxed">
            Upgrade your home with genuine appliances from {settings.name} using your partner bank credit card across 3, 6, 9, or 12 equal monthly installments.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white/10 border border-white/15 rounded-xl p-5 space-y-2.5 text-sm">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#34D399]" />
            <span>0% Markup up to 12 Months on Eligible Cards</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#34D399]" />
            <span>{settings.freeDeliveryNote}</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#34D399]" />
            <span>Same Official Manufacturer Warranty Included</span>
          </div>
        </div>
      </div>

      {/* Partner Banks */}
      <section>
        <h2 className="font-display font-bold text-2xl text-[#18212F] mb-5">
          Partner Banks &amp; Installment Tenures
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {settings.partnerBanks.map((bank) => (
            <div key={bank.name} className="bg-white border border-[#E2E7EF] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <CreditCard className="w-5 h-5 text-[#0E4478]" />
                <span className="text-xs font-semibold text-[#0F7A48]">{bank.markup}</span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#18212F]">{bank.name}</h3>
              <p className="text-xs text-[#4B5563] mt-1">
                Available tenures: {bank.plans.join(' / ')} Months
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive EMI Estimator */}
      <section className="bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-8">
        <h2 className="font-display font-bold text-2xl text-[#18212F] mb-2">
          Interactive Appliance EMI Calculator
        </h2>
        <p className="text-sm text-[#4B5563] mb-6">
          Pick any appliance from our live catalog to preview your exact monthly installment breakdown.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Select Appliance Model
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg text-[#18212F]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {formatPKR(p.price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Partner Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg text-[#18212F]"
                >
                  {settings.partnerBanks.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Duration (Months)
                </label>
                <div className="grid grid-cols-4 gap-1.5 bg-[#F6F8FB] border border-[#E2E7EF] p-1 rounded-lg">
                  {[3, 6, 9, 12].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMonths(m)}
                      className={`py-2 text-xs font-bold rounded-md tabular-nums transition-colors ${
                        selectedMonths === m
                          ? 'bg-[#0E4478] text-white'
                          : 'text-[#374151] hover:text-[#0E4478]'
                      }`}
                    >
                      {m}M
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F6F8FB] border border-[#E2E7EF] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#4B5563]">
              <span>Cash Price</span>
              <span className="font-semibold text-[#18212F] tabular-nums">
                {selectedProduct ? formatPKR(selectedProduct.price) : 'Rs. 0'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#4B5563]">
              <span>Plan</span>
              <span className="font-semibold text-[#18212F]">
                {selectedBank} · {selectedMonths} Months (0% Markup)
              </span>
            </div>
            <div className="pt-3 border-t border-[#E2E7EF]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A48]">
                Estimated Monthly Payment
              </p>
              <p className="font-display font-bold text-3xl text-[#0E4478] tabular-nums mt-1">
                {formatPKR(monthlyPayment)} <span className="text-sm font-medium text-[#4B5563]">/ month</span>
              </p>
            </div>
            {selectedProduct && (
              <button
                type="button"
                onClick={() => onNavigate({ type: 'product', productId: selectedProduct.id })}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
              >
                <span>View Product &amp; Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
