import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Truck,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ChevronRight,
  Sparkles,
  HeartHandshake,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { User, CartItem, DeliverySlot, UserAddress, Order } from '../types';
import { DELIVERY_SLOTS } from '../data/mockProducts';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  cartItems: CartItem[];
  appliedCoupon: { code: string; discountAmount: number } | null;
  onPlaceOrder: (orderPayload: any) => Promise<Order | null>;
  onOpenAuth: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  user,
  cartItems,
  appliedCoupon,
  onPlaceOrder,
  onOpenAuth,
}) => {
  if (!isOpen) return null;

  // Selected address or custom
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [customAddress, setCustomAddress] = useState<UserAddress>({
    id: 'addr-new',
    label: 'Home Delivery',
    street: '',
    aptSuite: '',
    city: 'San Francisco',
    state: 'CA',
    zip: '94105',
    gateCode: '',
    deliveryNotes: 'Leave at front door / contactless',
    isDefault: true,
  });
  const [useCustomAddress, setUseCustomAddress] = useState(!user?.addresses?.length);

  // Delivery slot
  const [selectedSlot, setSelectedSlot] = useState<DeliverySlot>(DELIVERY_SLOTS[0]);
  const [contactless, setContactless] = useState(true);

  // Driver Tip (10%, 15%, 20%, Custom, None)
  const [selectedTipPercent, setSelectedTipPercent] = useState<number>(15);
  const [customTip, setCustomTip] = useState<string>('');

  // Payment Method
  const [paymentType, setPaymentType] = useState<'card' | 'apple_pay' | 'google_pay' | 'cash'>('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');
  const [cardZip, setCardZip] = useState('94105');
  const [cardholderName, setCardholderName] = useState(user?.name || 'Alex Johnson');

  // Processing state & Error
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Calculations
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const freeShipping = subtotal >= 35.0;
  const deliveryFee = freeShipping && !selectedSlot.isExpress ? 0.0 : selectedSlot.fee;
  const serviceFee = 1.99;

  let tipAmount = 0;
  if (selectedTipPercent === -1) {
    tipAmount = parseFloat(customTip) || 0;
  } else if (selectedTipPercent > 0) {
    tipAmount = Number(((subtotal * selectedTipPercent) / 100).toFixed(2));
  }

  const tax = Number(((subtotal - discountAmount) * 0.085).toFixed(2));
  const total = Number((subtotal - discountAmount + deliveryFee + serviceFee + tipAmount + tax).toFixed(2));

  const activeAddress = useCustomAddress || !(user?.addresses && user.addresses.length > 0)
    ? customAddress
    : (user?.addresses && user.addresses[selectedAddressIndex]) || user?.addresses?.[0] || customAddress;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (useCustomAddress && !customAddress.street.trim()) {
      setErrorMessage('Please enter your delivery street address');
      return;
    }

    setIsProcessing(true);

    try {
      const orderPayload = {
        userId: user?.id || 'guest',
        userEmail: user?.email || 'guest.shopper@freshcart.com',
        userName: user?.name || cardholderName || 'Valued Shopper',
        items: cartItems.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          unit: item.product.unit,
          image: item.product.image,
          shopperNotes: item.shopperNotes,
        })),
        subtotal,
        discountAmount,
        couponCode: appliedCoupon?.code,
        deliveryFee,
        serviceFee,
        tipAmount,
        tax,
        total,
        deliveryAddress: activeAddress,
        deliverySlot: selectedSlot,
        contactlessDelivery: contactless,
        paymentMethod: {
          type: paymentType,
          brand: paymentType === 'card' ? 'Visa (Stripe)' : paymentType,
          last4: paymentType === 'card' ? '4242' : undefined,
        },
      };

      const result = await onPlaceOrder(orderPayload);
      if (!result) {
        setErrorMessage('Failed to place order. Please check payment details.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during payment processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div
        id="checkout-modal-card"
        className="bg-white rounded-3xl max-w-3xl w-full my-8 shadow-2xl border border-neutral-200 overflow-hidden relative flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold shadow-xs">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-900 leading-tight">Secure Stripe Checkout</h2>
              <p className="text-xs text-slate-400 font-medium">
                Encrypted 256-bit SSL • 100% Satisfaction Guarantee
              </p>
            </div>
          </div>
          <button
            id="close-checkout-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content Form */}
        <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Delivery Address */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>1. Delivery Destination</span>
              </h3>
              {user && (user.addresses?.length ?? 0) > 0 && (
                <button
                  type="button"
                  onClick={() => setUseCustomAddress(!useCustomAddress)}
                  className="text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
                >
                  {useCustomAddress ? 'Use Saved Address' : '+ New Address'}
                </button>
              )}
            </div>

            {user && (user.addresses?.length ?? 0) > 0 && !useCustomAddress ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {(user.addresses || []).map((addr, idx) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressIndex(idx)}
                    className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedAddressIndex === idx
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-2xs'
                        : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900">{addr.label}</span>
                      {selectedAddressIndex === idx && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 truncate">
                      {addr.street} {addr.aptSuite}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {addr.city}, {addr.state} {addr.zip}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Street Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 742 Evergreen Terrace"
                    value={customAddress.street}
                    onChange={(e) => setCustomAddress({ ...customAddress, street: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Apt / Suite / Floor</label>
                  <input
                    type="text"
                    placeholder="e.g. Apt 4B"
                    value={customAddress.aptSuite}
                    onChange={(e) => setCustomAddress({ ...customAddress, aptSuite: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gate / Entry Code</label>
                  <input
                    type="text"
                    placeholder="e.g. #1234"
                    value={customAddress.gateCode}
                    onChange={(e) => setCustomAddress({ ...customAddress, gateCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={customAddress.city}
                    onChange={(e) => setCustomAddress({ ...customAddress, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">State</label>
                    <input
                      type="text"
                      value={customAddress.state}
                      onChange={(e) => setCustomAddress({ ...customAddress, state: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Zip</label>
                    <input
                      type="text"
                      value={customAddress.zip}
                      onChange={(e) => setCustomAddress({ ...customAddress, zip: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Delivery Time Window & Drop-off Preference */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>2. Delivery Window</span>
            </h3>

            <div className="grid sm:grid-cols-3 gap-2.5">
              {DELIVERY_SLOTS.map((slot) => {
                const isSelected = selectedSlot.id === slot.id;
                return (
                  <div
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-2xs'
                        : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 mb-0.5">
                      <span>{slot.title}</span>
                      <span className={slot.fee === 0 ? 'text-emerald-600' : 'text-slate-700'}>
                        {slot.fee === 0 ? 'FREE' : `$${slot.fee.toFixed(2)}`}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{slot.timeWindow}</p>
                  </div>
                );
              })}
            </div>

            {/* Contactless Drop-off Switch */}
            <label className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
              <input
                type="checkbox"
                checked={contactless}
                onChange={(e) => setContactless(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-900">Leave at my doorstep (Contactless Delivery)</span>
                <p className="text-[11px] text-slate-400">
                  Your delivery driver will ring the doorbell and send a photo confirmation upon drop-off.
                </p>
              </div>
            </label>
          </div>

          {/* Section 3: Driver Tip */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-emerald-600" />
                <span>3. Delivery Driver Tip (100% goes to driver)</span>
              </h3>
              <span className="text-xs font-bold text-emerald-600">${tipAmount.toFixed(2)}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {[10, 15, 20].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setSelectedTipPercent(pct);
                    setCustomTip('');
                  }}
                  className={`px-3 py-1.5 rounded-full font-bold border transition-all cursor-pointer ${
                    selectedTipPercent === pct
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {pct}% (${((subtotal * pct) / 100).toFixed(2)})
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setSelectedTipPercent(-1);
                }}
                className={`px-3 py-1.5 rounded-full font-bold border transition-all cursor-pointer ${
                  selectedTipPercent === -1
                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Custom
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedTipPercent(0);
                  setCustomTip('');
                }}
                className={`px-3 py-1.5 rounded-full font-medium border transition-all cursor-pointer ${
                  selectedTipPercent === 0
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Not now
              </button>

              {selectedTipPercent === -1 && (
                <div className="flex items-center gap-1 w-24">
                  <span className="text-slate-400">$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.50"
                    placeholder="5.00"
                    value={customTip}
                    onChange={(e) => setCustomTip(e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-emerald-400 rounded-lg text-xs font-bold focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Payment Processor (Stripe Card Simulation) */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>4. Payment Method</span>
            </h3>

            {/* Payment Method Selector Pills */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentType('card')}
                className={`py-2 px-3 rounded-2xl border-2 font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  paymentType === 'card'
                    ? 'border-emerald-500 bg-emerald-50/60 text-emerald-950'
                    : 'border-slate-100 text-slate-600 bg-white hover:border-slate-200'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Credit / Debit</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentType('apple_pay')}
                className={`py-2 px-3 rounded-2xl border-2 font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  paymentType === 'apple_pay'
                    ? 'border-emerald-500 bg-emerald-50/60 text-emerald-950'
                    : 'border-slate-100 text-slate-600 bg-white hover:border-slate-200'
                }`}
              >
                <span>🍎 Apple Pay</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentType('google_pay')}
                className={`py-2 px-3 rounded-2xl border-2 font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  paymentType === 'google_pay'
                    ? 'border-emerald-500 bg-emerald-50/60 text-emerald-950'
                    : 'border-slate-100 text-slate-600 bg-white hover:border-slate-200'
                }`}
              >
                <span>G Pay</span>
              </button>
            </div>

            {/* Stripe Card Input Form */}
            {paymentType === 'card' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3 text-xs">
                <div className="flex items-center justify-between text-slate-400 text-[11px] pb-1 border-b border-slate-200">
                  <span className="flex items-center gap-1 font-bold text-slate-700">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Stripe Secure Elements
                  </span>
                  <span>Visa, MC, Amex, Discover</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Card Number</label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="4242 •••• •••• 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Expires (MM/YY)</label>
                    <input
                      type="text"
                      required
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">CVC / CVV</label>
                    <input
                      type="text"
                      required
                      placeholder="888"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Postal Code</label>
                    <input
                      type="text"
                      required
                      value={cardZip}
                      onChange={(e) => setCardZip(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentType !== 'card' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center py-6 text-xs text-slate-600">
                <p className="font-bold text-slate-900">
                  {paymentType === 'apple_pay' ? 'Apple Pay' : 'Google Pay'} Express Checkout
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  You will authenticate with Face ID / Biometrics on confirmation.
                </p>
              </div>
            )}
          </div>

          {/* Section 5: Order Summary Breakdown */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
            <h4 className="font-bold text-slate-900 text-xs">Final Price Calculation</h4>
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal ({cartItems.length} items)</span>
              <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Promo Discount ({appliedCoupon?.code})</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery Slot ({selectedSlot.title})</span>
              <span>{deliveryFee === 0 ? <strong className="text-emerald-600">FREE</strong> : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Service & Packaging Fee</span>
              <span>${serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Driver Tip</span>
              <span>${tipAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Sales Tax (8.5%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Charge</span>
              <span className="text-emerald-600 text-lg font-bold">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Place Order CTA */}
          <div className="pt-2">
            <button
              id="confirm-place-order-btn"
              type="submit"
              disabled={isProcessing || cartItems.length === 0}
              className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-base shadow-lg shadow-emerald-200/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Stripe Payment...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay ${total.toFixed(2)} & Place Grocery Order</span>
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-slate-400 mt-2 font-medium">
              By placing this order you agree to FreshCart Terms of Service & Fresh Produce Guarantee.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
