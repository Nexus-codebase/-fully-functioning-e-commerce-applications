import React, { useState } from 'react';
import {
  Clock,
  ShoppingBag,
  ArrowRight,
  Truck,
  CheckCircle2,
  ChevronRight,
  Receipt,
  Calendar,
  DollarSign,
  RotateCw,
  Search,
} from 'lucide-react';
import { Order } from '../types';

interface OrderHistoryViewProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onReorder: (order: Order) => void;
  onBackToShop: () => void;
}

export const OrderHistoryView: React.FC<OrderHistoryViewProps> = ({
  orders,
  onSelectOrder,
  onReorder,
  onBackToShop,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = (orders || []).filter((order) => {
    if (filter === 'active' && order.status === 'delivered') return false;
    if (filter === 'delivered' && order.status !== 'delivered') return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchNumber = order.orderNumber?.toLowerCase().includes(q);
      const matchItems = (order.items || []).some((item) => item.name?.toLowerCase().includes(q));
      return matchNumber || matchItems;
    }
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
            Grocery Order History
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track active live deliveries, view past supermarket receipts, or 1-click reorder your favorites.
          </p>
        </div>
        <button
          onClick={onBackToShop}
          className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          ← Return to Aisles
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['all', 'active', 'delivered'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize transition-all border cursor-pointer ${
                filter === f
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f === 'all' ? 'All Orders' : f === 'active' ? '⚡ Live & In Progress' : 'Delivered'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by item or order #..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-base text-slate-800">No orders found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            When you complete grocery purchases, your itemized receipts and live delivery tracks will appear here.
          </p>
          <button
            onClick={onBackToShop}
            className="mt-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isActive = order.status !== 'delivered' && order.status !== 'cancelled';

            return (
              <div
                key={order.id}
                id={`order-card-${order.id}`}
                className="bg-white rounded-3xl border border-slate-100 hover:border-emerald-200 hover:shadow-md transition-all p-5 sm:p-6 space-y-4"
              >
                {/* Top status bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900 text-sm sm:text-base">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs text-slate-300">•</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                        isActive
                          ? 'bg-amber-100 text-amber-800 animate-pulse'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isActive ? `⚡ ${order.status.replace('_', ' ')}` : '✓ Delivered'}
                    </span>
                  </div>
                </div>

                {/* Body: Images preview & metadata */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Item Image Avatars */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-md">
                    {(order.items || []).slice(0, 5).map((item, idx) => (
                      <div key={idx} className="relative group shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-2xl object-cover border border-slate-100"
                        />
                        <span className="absolute -bottom-1 -right-1 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                          x{item.quantity}
                        </span>
                      </div>
                    ))}
                    {(order.items || []).length > 5 && (
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 shrink-0">
                        +{(order.items || []).length - 5}
                      </div>
                    )}
                  </div>

                  {/* Summary amount & Address */}
                  <div className="text-left sm:text-right space-y-1">
                    <div className="text-lg sm:text-xl font-bold text-slate-900">
                      ${order.total.toFixed(2)}
                    </div>
                    <p className="text-xs text-slate-400">
                      {(order.items || []).length} {(order.items || []).length === 1 ? 'grocery product' : 'grocery products'}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                      {order.deliveryAddress?.street || 'Local Delivery'}, {order.deliveryAddress?.city || ''}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 font-medium">
                    {order.deliverySlot?.title || 'Express'} • {order.estimatedDeliveryTime || '30 mins'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onReorder(order)}
                      className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
                      <span>Re-Order Basket</span>
                    </button>

                    <button
                      onClick={() => onSelectOrder(order)}
                      className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 group cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{isActive ? 'Track Live' : 'View Details & Receipt'}</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
