import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Star,
  ShieldCheck,
  MapPin,
  Heart,
  Sparkles,
  ShoppingBag,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  quantityInCart: number;
  isFavorite: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity?: number, shopperNotes?: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onToggleFavorite: (productId: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  quantityInCart,
  isFavorite,
  onClose,
  onAddToCart,
  onUpdateQuantity,
  onToggleFavorite,
}) => {
  if (!product) return null;

  const [selectedQty, setSelectedQty] = useState(quantityInCart > 0 ? quantityInCart : 1);
  const [shopperNote, setShopperNote] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'nutrition' | 'ingredients'>('overview');

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="product-details-modal"
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 relative"
      >
        {/* Close Button */}
        <button
          id="close-product-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Image & Badges */}
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {discountPercent > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                    -{discountPercent}%
                  </span>
                )}
                {(product.dietary || []).map((d) => (
                  <span
                    key={d}
                    className="bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Farm Origin & Guarantee Badge */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Farm-to-Door Freshness Guarantee</span>
              </div>
              <p className="text-emerald-800 text-[11px] leading-relaxed">
                Sourced from <strong>{product.origin}</strong>. Hand-inspected by your dedicated personal shopper before delivery.
              </p>
            </div>
          </div>

          {/* Product Details & Actions */}
          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              {/* Category & Rating */}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-emerald-600 uppercase tracking-wider text-[11px]">
                  {product.category}
                </span>
                <div className="flex items-center gap-1 font-bold text-slate-700">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{product.rating?.toFixed(1) ?? '5.0'}</span>
                  <span className="text-slate-400 font-normal">({product.reviewsCount ?? 0} reviews)</span>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                {product.name}
              </h2>

              {/* Price & Unit */}
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-bold text-emerald-600">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-slate-400 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {product.unit}
                </span>
              </div>

              {/* Stock info */}
              <div className="flex items-center gap-2 text-xs text-emerald-600 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>In Stock ({product.stockCount ?? 15} available at local store)</span>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-slate-100 gap-4 pt-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-2 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                    activeTab === 'overview'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('nutrition')}
                  className={`pb-2 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                    activeTab === 'nutrition'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Nutrition Facts
                </button>
                <button
                  onClick={() => setActiveTab('ingredients')}
                  className={`pb-2 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                    activeTab === 'ingredients'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Ingredients
                </button>
              </div>

              {/* Tab Contents */}
              {activeTab === 'overview' && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {product.description}
                </p>
              )}

              {activeTab === 'nutrition' && (
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs space-y-2">
                  <div className="flex justify-between border-b border-slate-200 pb-1 font-bold text-slate-800">
                    <span>Serving Size</span>
                    <span>{product.nutrition?.servingSize || '1 portion'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-slate-600">
                    <div>Calories: <strong>{product.nutrition?.calories ?? 120} kcal</strong></div>
                    <div>Protein: <strong>{product.nutrition?.protein ?? '2g'}</strong></div>
                    <div>Carbohydrates: <strong>{product.nutrition?.carbs ?? '15g'}</strong></div>
                    <div>Total Fat: <strong>{product.nutrition?.fat ?? '1g'}</strong></div>
                    {product.nutrition?.fiber && (
                      <div>Dietary Fiber: <strong>{product.nutrition.fiber}</strong></div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'ingredients' && (
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs text-slate-600 leading-relaxed">
                  {product.ingredients?.join(', ') || '100% Single ingredient whole food.'}
                </div>
              )}

              {/* Shopper Special Instructions Input */}
              <div className="pt-2">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Note for Personal Shopper (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Please pick slightly green, or firm texture..."
                  value={shopperNote}
                  onChange={(e) => setShopperNote(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                />
              </div>
            </div>

            {/* Quantity Stepper & Add Button */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                  <button
                    onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}
                    className="w-8 h-8 flex items-center justify-center hover:bg-slate-200 rounded-lg text-slate-700 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-slate-800">{selectedQty}</span>
                  <button
                    onClick={() => setSelectedQty(selectedQty + 1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-slate-200 rounded-lg text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  id="modal-add-to-cart-btn"
                  onClick={() => {
                    onAddToCart(product, selectedQty, shopperNote);
                    onClose();
                  }}
                  className="flex-1 py-3 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md shadow-emerald-200/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add ${(product.price * selectedQty).toFixed(2)} to Basket</span>
                </button>

                <button
                  onClick={() => onToggleFavorite(product.id)}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                    isFavorite
                      ? 'bg-rose-50 text-rose-600 border-rose-200'
                      : 'bg-slate-100 text-slate-400 border-slate-200 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

