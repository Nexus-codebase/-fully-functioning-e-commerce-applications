import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  MapPin,
  ShoppingBag,
  Truck,
  Phone,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Package,
  RotateCw,
  Printer,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderTrackingModalProps {
  order: Order | null;
  onClose: () => void;
  onAdvanceStatus: (orderId: string) => Promise<void>;
  onReorder: (order: Order) => void;
}

const statusSteps: { key: OrderStatus; title: string; desc: string; icon: string }[] = [
  { key: 'placed', title: 'Order Placed', desc: 'Received & transmitted to store', icon: '📝' },
  { key: 'picking', title: 'Hand-Picking Produce', desc: 'Shopper inspecting quality & freshness', icon: '🧺' },
  { key: 'packed', title: 'Packed & Inspected', desc: 'Stored in temperature-controlled coolers', icon: '📦' },
  { key: 'out_for_delivery', title: 'Driver Out for Delivery', desc: 'Driver en route with live GPS', icon: '🚚' },
  { key: 'delivered', title: 'Delivered at Doorstep', desc: 'Drop-off completed with photo confirmation', icon: '🏡' },
];

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  onClose,
  onAdvanceStatus,
  onReorder,
}) => {
  if (!order) return null;

  const [isAdvancing, setIsAdvancing] = useState(false);
  const [activeTab, setActiveTab] = useState<'tracking' | 'items' | 'receipt'>('tracking');

  const currentStepIndex = statusSteps.findIndex((s) => s.key === order.status);

  const handleAdvance = async () => {
    setIsAdvancing(true);
    try {
      await onAdvanceStatus(order.id);
    } finally {
      setIsAdvancing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div
        id="order-tracking-modal-card"
        className="bg-white rounded-3xl max-w-2xl w-full my-6 shadow-2xl border border-slate-100 overflow-hidden relative flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold shadow-xs">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base sm:text-lg text-slate-900 leading-none">
                  Live Order Tracker
                </h2>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  {order.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Order #{order.orderNumber} • Placed {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              title="Print Receipt"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              id="close-tracker-btn"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-100 px-6 gap-6 bg-white text-xs font-bold">
          <button
            onClick={() => setActiveTab('tracking')}
            className={`py-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'tracking'
                ? 'border-emerald-500 text-emerald-600'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Live Status & Map
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`py-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'items'
                ? 'border-emerald-500 text-emerald-600'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Grocery Items ({(order.items || []).length})
          </button>
          <button
            onClick={() => setActiveTab('receipt')}
            className={`py-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'receipt'
                ? 'border-emerald-500 text-emerald-600'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Itemized Tax Receipt
          </button>
        </div>

        {/* Tab 1: Live Status & Map */}
        {activeTab === 'tracking' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Live Delivery Map Graphic Simulation */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 relative p-4 text-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Live Route Simulation
                </span>
                <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full text-[11px]">
                  Estimated: {order.estimatedDeliveryTime}
                </span>
              </div>

              {/* Map SVG Canvas */}
              <div className="relative w-full h-36 bg-gradient-to-br from-emerald-50/50 to-slate-100 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-between px-6">
                {/* SVG Route Path Line */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M 60 70 Q 180 30, 300 70 T 540 70"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeDasharray="6,6"
                    className="animate-pulse"
                  />
                </svg>

                {/* Point A: Supermarket */}
                <div className="relative z-10 text-center flex flex-col items-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md font-bold text-base">
                    🏪
                  </div>
                  <span className="text-[10px] font-bold text-slate-800 mt-1">FreshCart Store</span>
                  <span className="text-[9px] text-slate-400">Aisle Fulfillment</span>
                </div>

                {/* Moving Vehicle based on progress */}
                <div
                  className={`relative z-10 transition-all duration-700 flex flex-col items-center ${
                    order.status === 'out_for_delivery'
                      ? 'scale-110 -translate-y-1'
                      : order.status === 'delivered'
                      ? 'translate-x-12 opacity-80'
                      : 'opacity-50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg font-bold">
                    🚚
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 mt-1">
                    {order.status === 'out_for_delivery' ? 'Driver En Route' : 'Delivery Van'}
                  </span>
                </div>

                {/* Point B: Customer Home */}
                <div className="relative z-10 text-center flex flex-col items-center">
                  <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-md font-bold text-base">
                    🏡
                  </div>
                  <span className="text-[10px] font-bold text-slate-800 mt-1 truncate max-w-[90px]">
                    {order.deliveryAddress?.street ? order.deliveryAddress.street.split(' ')[0] : 'Home'}...
                  </span>
                  <span className="text-[9px] text-slate-400">Destination</span>
                </div>
              </div>
            </div>

            {/* Step Progress Checklist */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-900">Order Progress Timeline</h3>

              <div className="space-y-3 relative pl-6 border-l-2 border-emerald-200 ml-3">
                {statusSteps.map((step, idx) => {
                  const isCompleted = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <div key={step.key} className="relative">
                      {/* Circle indicator */}
                      <div
                        className={`absolute -left-[31px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isCompleted
                            ? 'bg-emerald-500 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold ${isCurrent ? 'text-emerald-600' : isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                            {step.icon} {step.title}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                              Active Stage
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Shopper & Driver Profiles */}
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {order.shopper && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Your Personal Shopper
                  </span>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={order.shopper.avatar}
                      alt={order.shopper.name}
                      className="w-10 h-10 rounded-full object-cover border border-emerald-200"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900">{order.shopper.name}</h4>
                      <p className="text-[11px] text-slate-400">⭐ {order.shopper.rating} • 1,200+ orders picked</p>
                    </div>
                  </div>
                </div>
              )}

              {order.driver && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Delivery Driver
                  </span>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={order.driver.avatar}
                      alt={order.driver.name}
                      className="w-10 h-10 rounded-full object-cover border border-emerald-200"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900">{order.driver.name}</h4>
                      <p className="text-[11px] text-slate-400">⭐ {order.driver.rating} • {order.driver.vehicle}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Simulation Button (For reviewer/testing flow) */}
            {order.status !== 'delivered' && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-900">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Test next fulfillment stage in real time:</span>
                </div>
                <button
                  onClick={handleAdvance}
                  disabled={isAdvancing}
                  className="px-3.5 py-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  <RotateCw className={`w-3 h-3 ${isAdvancing ? 'animate-spin' : ''}`} />
                  <span>Advance Status</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Grocery Items */}
        {activeTab === 'items' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            <h3 className="font-bold text-sm text-slate-900">
              Basket Inventory ({(order.items || []).length} items)
            </h3>

            <div className="divide-y divide-slate-100">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900">{item.name}</h4>
                      <p className="text-[11px] text-slate-400">
                        Qty: {item.quantity} • {item.unit}
                      </p>
                      {item.shopperNotes && (
                        <p className="text-[10px] text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded-md inline-block mt-0.5">
                          Note: "{item.shopperNotes}"
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="font-bold text-slate-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => {
                  onReorder(order);
                  onClose();
                }}
                className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Re-Order This Entire Basket</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Itemized Receipt */}
        {activeTab === 'receipt' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4 font-mono text-slate-800">
              <div className="text-center border-b border-slate-200 pb-3">
                <h3 className="font-sans font-bold text-base text-slate-900">FreshCart Supermarket Inc.</h3>
                <p className="text-[11px] text-slate-500 font-sans">Official Payment & Tax Invoice Receipt</p>
                <p className="text-[10px] text-slate-400 mt-1">Receipt ID: {order.orderNumber} • Date: {new Date(order.createdAt).toLocaleDateString()}</p>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between font-bold border-b border-slate-200 pb-1">
                  <span>ITEM</span>
                  <span>TOTAL</span>
                </div>
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="truncate max-w-[260px]">{item.quantity}x {item.name}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-2 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount ({order.couponCode})</span>
                    <span>-${order.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>${order.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee</span>
                  <span>${order.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Driver Tip</span>
                  <span>${order.tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sales Tax</span>
                  <span>${order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                  <span>TOTAL CHARGED</span>
                  <span className="text-emerald-600">${order.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center pt-2 text-[10px] text-slate-400 font-sans border-t border-slate-200">
                Payment processed via Stripe • Card ending in {order.paymentMethod.last4 || '4242'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
