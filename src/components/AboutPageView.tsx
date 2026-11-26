import React from 'react';
import { Award, ShieldCheck, Truck, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { STORE_INFO } from '../data/catalog';
import { ActiveView } from '../types/store';
import { ProductImage } from './ProductImage';

interface AboutPageViewProps {
  onNavigate: (view: ActiveView) => void;
}

export const AboutPageView: React.FC<AboutPageViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#6B7280]" aria-label="Breadcrumb">
        <button type="button" onClick={() => onNavigate({ type: 'home' })} className="hover:text-[#0E4478]">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#18212F]">About Us</span>
      </nav>

      {/* Hero Split */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7]">
            Heritage &amp; Trust · Since 1972
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#18212F] leading-tight text-balance">
            Over Five Decades of Genuine Home Appliances &amp; Honest Pricing
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
            Founded in 1972, Shamshad Electronics has grown from a family-run electronics showroom into a trusted destination for modern inverter air conditioners, refrigerators, 4K QLED TVs, and kitchen appliances across Pakistan.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'catalog' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
            >
              <span>Explore Our Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'contact' })}
              className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors"
            >
              Visit or Contact Us
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 h-60 sm:h-80 rounded-xl overflow-hidden border border-[#E2E7EF]">
          <ProductImage
            src={STORE_INFO.heroImage}
            alt="Shamshad Electronics showroom heritage"
            className="w-full h-full object-cover"
          />
        </div>
      </motion.section>

      {/* Key Proof Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {[
          { icon: Award, value: '1972', label: 'Year Established' },
          { icon: ShieldCheck, value: '100%', label: 'Factory-Sealed Stock' },
          { icon: Users, value: '10+ Brands', label: 'Authorized Partners' },
          { icon: Truck, value: 'Nationwide', label: 'Cash on Delivery & EMI' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
              className="bg-white border border-[#E2E7EF] rounded-xl p-4 sm:p-6"
            >
              <Icon className="w-5 h-5 text-[#0284C7] mb-2" />
              <p className="font-display font-bold text-xl sm:text-2xl text-[#0E4478] tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-0.5">{stat.label}</p>
            </motion.div>
          );
        })}
      </section>

      {/* Core Standards */}
      <section className="bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Official Brand Warranty',
            desc: 'Every unit ships with stamped brand warranty cards valid at authorized service centers across Pakistan.',
          },
          {
            title: 'Transparent Daily Rates',
            desc: 'We publish clear cash prices alongside 365-day historical pricing and 0% markup bank installment options.',
          },
          {
            title: 'Open-Box COD Inspection',
            desc: 'Customers can inspect outer packaging, model numbers, and factory seals before completing Cash on Delivery payment.',
          },
        ].map((item) => (
          <div key={item.title} className="space-y-2">
            <div className="flex items-center gap-2 text-[#0F7A48] font-display font-semibold text-base">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <h2>{item.title}</h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
