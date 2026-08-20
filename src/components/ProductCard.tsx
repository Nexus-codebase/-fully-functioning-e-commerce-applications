import React from 'react';
import { Plus, Minus, Heart, Star, Sparkles, MapPin, Tag } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  isFavorite: boolean;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onToggleFavorite: (productId: string) => void;
  onOpenDetails: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantityInCart,
  isFavorite,
  onAddToCart,
  onUpdateQuantity,
  onToggleFavorite,
  onOpenDetails,
}) => {
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div
      id={`product-card-${product.id}`}
      className="group bg-white rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden relative"
    >
      {/* Top badges & Favorite heart */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10 pointer-events-none">
        <div className="flex flex-col gap-1">
          {discountPercent > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs pointer-events-auto">
              -{discountPercent}%
            </span>
          )}
          {product.dietary?.includes('Organic') && (
            <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs pointer-events-auto">
              Organic
            </span>
          )}
        </div>

        <button
          id={`fav-btn-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all pointer-events-auto shadow-xs cursor-pointer ${
            isFavorite
              ? 'bg-rose-50 text-rose-600 border border-rose-200 scale-105'
              : 'bg-white/90 backdrop-blur-xs text-slate-400 hover:text-rose-500 border border-slate-200/70'
          }`}
          title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      {/* Product Image Section */}
      <div
        onClick={() => onOpenDetails(product)}
        className="cursor-pointer relative pt-[75%] bg-slate-50 overflow-hidden"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Product Info Section */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div onClick={() => onOpenDetails(product)} className="cursor-pointer space-y-1">
          {/* Origin and Rating */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1 truncate max-w-[140px]">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">{product.origin}</span>
            </span>
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)} <span className="text-slate-400 font-normal">({product.reviewsCount})</span>
            </span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-2 leading-snug group-hover:text-emerald-600 transition-colors">
            {product.name}
          </h3>

          {/* Unit / Weight specification */}
          <p className="text-xs text-slate-400 font-medium">{product.unit}</p>

          {/* Dietary tags */}
          <div className="flex flex-wrap gap-1 pt-1">
            {(product.dietary || []).slice(0, 2).map((d) => (
              <span
                key={d}
                className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full"
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        {/* Price & Action Button */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-emerald-600">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {/* Cart Actions */}
          {quantityInCart > 0 ? (
            <div className="flex items-center rounded-xl bg-slate-900 text-white shadow-xs p-0.5">
              <button
                id={`cart-decrease-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQuantity(product.id, quantityInCart - 1);
                }}
                className="w-7 h-7 flex items-center justify-center hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold">{quantityInCart}</span>
              <button
                id={`cart-increase-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQuantity(product.id, quantityInCart + 1);
                }}
                className="w-7 h-7 flex items-center justify-center hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              id={`add-to-cart-${product.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-2xs group/btn cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 group-hover/btn:rotate-90 transition-transform" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

