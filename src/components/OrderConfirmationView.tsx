import React from 'react';
import { CheckCircle2, Printer, Truck, ArrowRight } from 'lucide-react';
import { ActiveView, Order } from '../types/store';
import { formatPKR } from '../utils/format';

interface OrderConfirmationViewProps {
  order: Order;
  onNavigate: (view: ActiveView) => void;
}

export const OrderConfirmationView: React.FC<OrderConfirmationViewProps> = ({
  order,
  onNavigate,
}) => {
  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E7EF]">
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="w-8 h-8 text-[#0F7A48] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A48]">
                Order Confirmed
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#18212F] tabular-nums">
                Order #{order.id}
              </h1>
              <p className="text-sm text-[#4B5563] mt-1">
                Thank you, {order.customer.fullName}. Our dispatch team is preparing your sealed appliance order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0E4478] bg-[#EEF3F8] hover:bg-[#E1EAF3] rounded-lg transition-colors self-start"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
        </div>

        {/* Customer & Shipping Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
              Delivery Address
            </p>
            <p className="font-semibold text-[#18212F]">{order.customer.fullName}</p>
            <p className="text-[#4B5563] text-xs mt-0.5">{order.customer.address}</p>
            <p className="text-[#4B5563] text-xs">{order.customer.city}</p>
            <p className="text-[#4B5563] text-xs tabular-nums mt-0.5">{order.customer.phone}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
              Payment Method
            </p>
            <p className="font-semibold text-[#18212F]">
              {order.paymentMethod === 'cod'
                ? 'Cash on Delivery (COD)'
                : order.paymentMethod === 'emi'
                ? `0% Bank EMI (${order.emiBank})`
                : 'Direct Bank Transfer'}
            </p>
            {order.paymentMethod === 'emi' && order.emiMonths && (
              <p className="text-xs text-[#0F7A48] font-medium mt-0.5 tabular-nums">
                {order.emiMonths} Monthly Installments
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
              Estimated Arrival
            </p>
            <p className="font-semibold text-[#0E4478] flex items-center gap-1.5">
              <Truck className="w-4 h-4 shrink-0" />
              {order.estimatedDelivery}
            </p>
            <p className="text-xs text-[#4B5563] mt-0.5">Official brand warranty enclosed</p>
          </div>
        </div>

        {/* Itemized Receipt */}
        <div className="border border-[#E2E7EF] rounded-xl overflow-hidden">
          <div className="bg-[#F6F8FB] px-4 py-3 border-b border-[#E2E7EF] text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
            Order Receipt Summary
          </div>
          <div className="divide-y divide-[#E2E7EF]">
            {order.items.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-[#18212F]">{item.title}</p>
                  <p className="text-xs text-[#4B5563]">
                    {item.variantLabel} · SKU {item.sku} · Qty {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-[#0E4478] tabular-nums shrink-0">
                  {formatPKR(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="bg-[#F6F8FB] p-4 border-t border-[#E2E7EF] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#4B5563]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPKR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4B5563]">
              <span>Shipping</span>
              <span className="tabular-nums">{order.shippingFee === 0 ? 'FREE' : formatPKR(order.shippingFee)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#0F7A48]">
                <span>Discount</span>
                <span className="tabular-nums">-{formatPKR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-display font-bold text-lg text-[#18212F] pt-2 border-t border-[#E2E7EF]">
              <span>Total</span>
              <span className="text-[#0E4478] tabular-nums">{formatPKR(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'track-order', initialOrderId: order.id })}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
          >
            <span>Track This Order</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'home' })}
            className="px-5 py-3 text-sm font-semibold text-[#374151] bg-[#F6F8FB] hover:bg-[#EAEEF5] border border-[#E2E7EF] rounded-lg transition-colors"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    </div>
  );
};
