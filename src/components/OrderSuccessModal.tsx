import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Clock,
  MapPin,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Receipt,
  Truck,
} from 'lucide-react';
import { Order } from '../types';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onTrackOrder: (order: Order) => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  onClose,
  onTrackOrder,
}) => {
  useEffect(() => {
    if (order) {
      // Fire celebratory confetti!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#059669', '#10b981', '#34d399', '#fbbf24', '#f59e0b'],
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [order]);

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in zoom-in-95 duration-200">
      <div
        id="order-success-modal"
        className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 text-center relative"
      >
        {/* Celebration Icon */}
        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-emerald-500 shadow-xs border border-emerald-100">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        {/* Heading */}
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
          Order Confirmed!
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
          Thank you for shopping with FreshCart! Your personal shopper has been assigned.
        </p>

        {/* Order Details Card */}
        <div className="my-5 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2.5">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Order Number</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{order.orderNumber}</span>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full">
              ⚡ {order.deliverySlot.title}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Estimated Arrival: <strong className="text-slate-900">{order.estimatedDeliveryTime}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">
              Deliver to: <strong className="text-slate-900">{order.deliveryAddress.street}, {order.deliveryAddress.city}</strong>
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 font-bold text-slate-900">
            <span>Items ({order.items.length} products)</span>
            <span className="text-emerald-600 text-sm font-bold">${order.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-1">
          <button
            id="track-order-live-btn"
            onClick={() => {
              onClose();
              onTrackOrder(order);
            }}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md shadow-emerald-200/50 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <Truck className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Track Live Order & Personal Shopper</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition-colors cursor-pointer"
          >
            Continue Shopping Aisles
          </button>
        </div>
      </div>
    </div>
  );
};
