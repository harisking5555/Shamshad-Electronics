import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { CartItem } from '../types/store';
import { STORE_INFO } from '../data/catalog';
import { calculateMonthlyEMI, formatPKR } from '../utils/format';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onProceedToCheckout: () => void;
  onBrowseCatalog: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onBrowseCatalog,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeDeliveryRemaining = Math.max(0, STORE_INFO.freeDeliveryThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / STORE_INFO.freeDeliveryThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#092E54]/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E2E7EF]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E7EF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0E4478]" />
            <h2 className="font-display font-bold text-lg text-[#18212F] tabular-nums">
              Shopping Cart ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="p-2 text-[#4B5563] hover:text-[#18212F] hover:bg-[#F6F8FB] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F6F8FB] border-b border-[#E2E7EF]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#18212F] mb-1.5">
              <Truck className="w-4 h-4 text-[#0F7A48] shrink-0" />
              {freeDeliveryRemaining === 0 ? (
                <span className="text-[#0F7A48] font-semibold">
                  You qualify for Free Nationwide Delivery
                </span>
              ) : (
                <span className="tabular-nums">
                  Add {formatPKR(freeDeliveryRemaining)} more for free nationwide delivery
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-[#E2E7EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0F7A48] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F6F8FB] border border-[#E2E7EF] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#0E4478]" />
              </div>
              <h3 className="font-display font-semibold text-base text-[#18212F] mb-1">
                Your cart is empty
              </h3>
              <p className="text-sm text-[#4B5563] max-w-xs mb-6">
                Explore air conditioners, refrigerators, smart TVs, and home appliances with official warranty.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] rounded-lg transition-colors"
              >
                Browse Appliances
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex gap-4 pb-4 border-b border-[#E2E7EF] last:border-b-0"
              >
                <div className="w-20 h-20 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF] overflow-hidden shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0E4478]">
                        {item.brand} · {item.sku}
                      </p>
                      <h4 className="text-sm font-semibold text-[#18212F] line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#4B5563] mt-0.5">{item.variantLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variantId)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 text-[#6B7280] hover:text-[#DC2626] rounded transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#E2E7EF] rounded-lg bg-[#F6F8FB]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.variantId, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#374151] hover:text-[#0E4478] transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-[#18212F] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.variantId, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#374151] hover:text-[#0E4478] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-[#0E4478] tabular-nums">
                        {formatPKR(item.price * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-[#6B7280] tabular-nums">
                          {formatPKR(item.price)} each
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E2E7EF] bg-[#F6F8FB] space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4B5563]">Subtotal</span>
                <span className="font-display font-bold text-lg text-[#18212F] tabular-nums">
                  {formatPKR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#0F7A48] font-medium">
                <span>0% Bank EMI available</span>
                <span className="tabular-nums">From {formatPKR(calculateMonthlyEMI(subtotal, 12))}/mo</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
