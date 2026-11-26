import React from 'react';
import { X, Trash2, ShoppingCart } from 'lucide-react';
import { Product } from '../types/store';
import { calculateMonthlyEMI, formatPKR } from '../utils/format';
import { ProductImage } from './ProductImage';

interface CompareModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  products,
  onClose,
  onRemove,
  onOpenProduct,
  onAddToCart,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Compare Appliances">
      <div className="fixed inset-0 bg-[#092E54]/55 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-5xl bg-white rounded-xl border border-[#E2E7EF] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E2E7EF] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-[#18212F]">
              Side-by-Side Appliance Comparison
            </h2>
            <p className="text-xs text-[#4B5563]">
              Compare specifications, official warranty, and monthly installments ({products.length} of 3 selected)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-2 text-[#4B5563] hover:bg-[#F6F8FB] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {products.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#18212F]">
                No appliances selected for comparison yet.
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                Click &ldquo;Compare&rdquo; on any product card to compare up to 3 models side by side.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left min-w-[640px]">
                <thead>
                  <tr>
                    <th className="w-44 py-3 pr-4 text-xs font-semibold uppercase tracking-wider text-[#6B7280] align-top">
                      Model
                    </th>
                    {products.map((product) => (
                      <th key={product.id} className="p-3 border border-[#E2E7EF] bg-[#F6F8FB] align-top w-64">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0E4478]">
                            {product.brand}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemove(product.id)}
                            aria-label={`Remove ${product.title}`}
                            className="text-[#6B7280] hover:text-[#DC2626]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div
                          onClick={() => {
                            onClose();
                            onOpenProduct(product.id);
                          }}
                          className="aspect-[4/3] bg-white rounded border border-[#E2E7EF] overflow-hidden mb-3 cursor-pointer"
                        >
                          <ProductImage src={product.image} alt={product.title} className="w-full h-full object-cover" />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct(product.id);
                          }}
                          className="text-sm font-semibold text-[#18212F] hover:text-[#0E4478] text-left line-clamp-2"
                        >
                          {product.title}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#4B5563] border-b border-[#E2E7EF]">Cash Price</td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E2E7EF] font-display font-bold text-base text-[#0E4478] tabular-nums">
                        {formatPKR(p.price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#4B5563] border-b border-[#E2E7EF]">0% Monthly EMI (12m)</td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E2E7EF] font-semibold text-[#0F7A48] tabular-nums">
                        {formatPKR(calculateMonthlyEMI(p.price, 12))}/mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#4B5563] border-b border-[#E2E7EF]">Model SKU</td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E2E7EF] text-[#18212F] tabular-nums">
                        {p.modelCode}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#4B5563] border-b border-[#E2E7EF]">Warranty</td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E2E7EF] text-xs text-[#374151]">
                        {p.warranty}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#4B5563] border-b border-[#E2E7EF]">Key Spec</td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E2E7EF] text-xs text-[#374151]">
                        {p.specs[0] ? `${p.specs[0].label}: ${p.specs[0].value}` : p.shortSubtitle}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#4B5563]">Action</td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E2E7EF]">
                        <button
                          type="button"
                          onClick={() => onAddToCart(p)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
