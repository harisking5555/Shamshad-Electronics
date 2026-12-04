import React from 'react';
import { ShoppingCart, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import { Product } from '../types/store';
import { calculateMonthlyEMI, calculateSavingsPercent, formatPKR } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onOpenProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenProduct,
  onAddToCart,
}) => {
  const savings = calculateSavingsPercent(product.price, product.regularPrice);
  const monthlyEmi = calculateMonthlyEMI(product.price, 12);

  return (
    <article className="h-full group bg-white border border-[#DCE2EA] rounded-xl overflow-hidden flex flex-col hover:border-[#0369A1]/50 hover:shadow-[0_12px_28px_-10px_rgba(14,68,120,0.14)] transition-all duration-200">
      {/* Studio Image Area (Uncropped full-height product display) */}
      <div
        onClick={() => onOpenProduct(product.id)}
        className="relative h-40 sm:h-52 w-full bg-white p-2 sm:p-3 flex items-center justify-center overflow-hidden cursor-pointer border-b border-[#E5E9F0]"
      >
        <ProductImage
          src={product.image}
          alt={`${product.title} - ${product.brand} official warranty Pakistan`}
          title={`${product.title} (${formatPKR(product.price)})`}
          className="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105"
        />
        {savings > 0 && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 text-[10px] sm:text-[11px] font-bold text-white bg-[#0369A1] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded">
            Save {savings}%
          </span>
        )}
      </div>

      {/* Content Block */}
      <div className="p-2.5 sm:p-4 lg:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-[#4B5563] mb-1">
          <span className="uppercase tracking-wider font-semibold text-[#0E4478] truncate">
            {product.brand}
          </span>
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 tabular-nums text-[#374151]">
            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="text-left font-display font-semibold text-xs sm:text-[15px] leading-snug text-[#18212F] hover:text-[#0E4478] transition-colors line-clamp-2 mb-2"
        >
          {product.title}
        </button>

        <div className="mt-auto pt-2 sm:pt-3 border-t border-[#F0F3F7]">
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="font-display font-bold text-sm sm:text-lg text-[#0E4478] tabular-nums">
              {formatPKR(product.price)}
            </span>
            {product.regularPrice > product.price && (
              <span className="text-[10px] sm:text-xs text-[#9CA3AF] line-through tabular-nums">
                {formatPKR(product.regularPrice)}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-1 mt-0.5 sm:mt-1 text-[10px] sm:text-xs">
            <span className="font-semibold text-[#0F7A48] tabular-nums truncate">
              {formatPKR(monthlyEmi)}/mo EMI
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[#4B5563] shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0369A1]" />
              <span>{product.inStock ? 'Free Delivery' : 'Pre-Order'}</span>
            </span>
          </div>

          {/* Actions: Add to Cart + View Details (No Compare, No SKU) */}
          <div className="mt-2.5 sm:mt-3.5 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenProduct(product.id)}
              className="px-2 sm:px-3 py-2 sm:py-2.5 text-[11px] sm:text-xs font-medium rounded-lg border bg-white text-[#0E4478] border-[#DCE2EA] hover:border-[#0E4478] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              <span>Details</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
