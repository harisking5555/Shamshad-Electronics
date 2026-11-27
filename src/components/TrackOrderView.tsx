import React, { useState } from 'react';
import { Search, CheckCircle2, PackageCheck, Truck, Home } from 'lucide-react';
import { Order } from '../types/store';
import { formatPKR } from '../utils/format';
import { fetchOrderByIdFromFirestore } from '../services/storeService';

interface TrackOrderViewProps {
  orders: Order[];
  initialOrderId?: string;
}

const STEPS: Order['status'][] = ['Confirmed', 'Quality Check', 'Dispatched', 'Delivered'];

export const TrackOrderView: React.FC<TrackOrderViewProps> = ({ orders, initialOrderId }) => {
  const [queryId, setQueryId] = useState(initialOrderId || orders[0]?.id || 'SE-1972-1042');
  const [activeOrderId, setActiveOrderId] = useState(initialOrderId || orders[0]?.id || 'SE-1972-1042');
  const [remoteOrder, setRemoteOrder] = useState<Order | null>(null);
  const [searchingRemote, setSearchingRemote] = useState(false);

  React.useEffect(() => {
    if (initialOrderId) {
      setQueryId(initialOrderId);
      setActiveOrderId(initialOrderId);
      setRemoteOrder(null);
    }
  }, [initialOrderId]);

  const localMatch = orders.find(
    (o) => o.id.toLowerCase() === activeOrderId.trim().toLowerCase()
  );
  const matchedOrder =
    localMatch ||
    (remoteOrder && remoteOrder.id.toLowerCase() === activeOrderId.trim().toLowerCase()
      ? remoteOrder
      : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = queryId.trim();
    if (!cleaned) return;
    setActiveOrderId(cleaned);
    const existsLocally = orders.some((o) => o.id.toLowerCase() === cleaned.toLowerCase());
    if (!existsLocally) {
      setSearchingRemote(true);
      try {
        const fetched = await fetchOrderByIdFromFirestore(cleaned);
        setRemoteOrder(fetched);
      } finally {
        setSearchingRemote(false);
      }
    }
  };

  const currentStepIndex = matchedOrder ? STEPS.indexOf(matchedOrder.status) : -1;

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] mb-1">
          Live Dispatch Lookup
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#18212F] mb-2">
          Track Your Order
        </h1>
        <p className="text-sm text-[#4B5563] mb-6">
          Enter your Shamshad Electronics order reference number to check inspection and courier status.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID (e.g. SE-1972-1042)"
              className="w-full pl-10 pr-4 py-3 text-sm bg-[#F6F8FB] border border-[#E2E7EF] rounded-lg uppercase focus:outline-none focus:border-[#0E4478] tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={searchingRemote}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#0E4478] hover:bg-[#092E54] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {searchingRemote ? 'Searching...' : 'Check Status'}
          </button>
        </form>

        {/* Quick demo order buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
          <span>Recent orders:</span>
          {orders.slice(0, 4).map((ord) => (
            <button
              key={ord.id}
              type="button"
              onClick={() => {
                setQueryId(ord.id);
                setActiveOrderId(ord.id);
              }}
              className={`px-2.5 py-1 rounded border font-semibold tabular-nums transition-colors ${
                activeOrderId.toLowerCase() === ord.id.toLowerCase()
                  ? 'bg-[#0E4478] text-white border-[#0E4478]'
                  : 'bg-[#F6F8FB] text-[#0E4478] border-[#E2E7EF] hover:border-[#0E4478]'
              }`}
            >
              {ord.id}
            </button>
          ))}
        </div>
      </div>

      {matchedOrder ? (
        <div className="bg-white border border-[#E2E7EF] rounded-xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E7EF]">
            <div>
              <p className="text-xs text-[#4B5563]">
                Order #{matchedOrder.id} · Placed {matchedOrder.createdAt}
              </p>
              <h2 className="font-display font-bold text-xl text-[#0E4478] mt-1">
                Status: {matchedOrder.status}
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#4B5563]">Estimated Delivery</p>
              <p className="font-semibold text-sm text-[#18212F]">
                {matchedOrder.estimatedDelivery}
              </p>
            </div>
          </div>

          {/* 4-Step Progress Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              {
                status: 'Confirmed',
                title: 'Order Confirmed',
                desc: 'Invoice & stock allocated',
                icon: CheckCircle2,
              },
              {
                status: 'Quality Check',
                title: 'Seal & Warranty Check',
                desc: 'Factory seal & card verified',
                icon: PackageCheck,
              },
              {
                status: 'Dispatched',
                title: 'Dispatched',
                desc: `In transit to ${matchedOrder.customer.city}`,
                icon: Truck,
              },
              {
                status: 'Delivered',
                title: 'Delivered',
                desc: 'Handed over at doorstep',
                icon: Home,
              },
            ].map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx <= currentStepIndex;
              return (
                <div
                  key={step.status}
                  className={`p-4 rounded-xl border ${
                    isCompleted
                      ? 'border-[#0F7A48]/40 bg-[#ECFDF5]/60'
                      : 'border-[#E2E7EF] bg-[#F6F8FB] opacity-65'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-2 ${
                      isCompleted ? 'text-[#0F7A48]' : 'text-[#6B7280]'
                    }`}
                  />
                  <p className="font-display font-semibold text-sm text-[#18212F]">{step.title}</p>
                  <p className="text-xs text-[#4B5563] mt-0.5">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Items Summary */}
          <div className="pt-4 border-t border-[#E2E7EF] space-y-2">
            <h3 className="font-display font-semibold text-sm text-[#18212F]">Items in Shipment</h3>
            {matchedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex justify-between text-sm text-[#374151]"
              >
                <span>
                  {item.title} ({item.variantLabel}) × {item.quantity}
                </span>
                <span className="font-semibold text-[#0E4478] tabular-nums">
                  {formatPKR(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-2 border-t border-[#E2E7EF] flex justify-between font-bold text-base text-[#18212F]">
              <span>Order Total</span>
              <span className="text-[#0E4478] tabular-nums">{formatPKR(matchedOrder.total)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E7EF] rounded-xl p-8 text-center">
          <p className="font-display font-semibold text-base text-[#18212F]">
            No order found matching &ldquo;{activeOrderId}&rdquo;
          </p>
          <p className="text-xs text-[#4B5563] mt-1">
            Click one of the recent sample orders above or complete checkout to generate a new trackable order.
          </p>
        </div>
      )}
    </div>
  );
};
