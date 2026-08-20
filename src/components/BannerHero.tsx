import React from 'react';
import {
  Sparkles,
  Truck,
  ShieldCheck,
  Tag,
  Clock,
  ArrowRight,
  Leaf,
} from 'lucide-react';

interface BannerHeroProps {
  onOpenAiRecipe: () => void;
  onFilterDeals: () => void;
}

export const BannerHero: React.FC<BannerHeroProps> = ({
  onOpenAiRecipe,
  onFilterDeals,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-6">
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Main Banner: Farm Fresh Deliveries with Sleek theme */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-emerald-900 text-white p-6 sm:p-8 flex flex-col justify-between shadow-sm min-h-[220px]">
          {/* Subtle Background Pattern */}
          <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
            <Leaf className="w-64 h-64 text-white" />
          </div>
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-emerald-700/20 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-3 z-10 max-w-lg">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-[11px] font-bold text-white shadow-xs uppercase tracking-wider">
              <Truck className="w-3.5 h-3.5 text-white" />
              <span>Free 30-Min Express Delivery on orders over $35</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Farm Fresh Organic Groceries <br className="hidden sm:inline" />
              <span className="text-emerald-400">Delivered to Your Door</span>
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed line-clamp-2">
              Locally sourced produce, grass-fed meats, wild seafood & artisan bakery hand-picked by your dedicated personal shopper.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 z-10">
            <button
              onClick={onFilterDeals}
              className="px-5 py-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Tag className="w-4 h-4 text-emerald-600" />
              <span>Shop Weekly Specials (Save Up to 30%)</span>
            </button>

            <div className="flex items-center gap-4 text-xs font-semibold text-emerald-200">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Freshness Guarantee
              </span>
            </div>
          </div>
        </div>

        {/* AI Recipe Assistant Highlight Card */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 flex flex-col justify-between shadow-sm border border-slate-800">
          <div className="space-y-2.5 z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 fill-amber-400" />
              <span>Smart AI Meal Planner</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold leading-tight text-white">
              Don't know what to cook tonight?
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed">
              Gemini AI generates delicious recipes & instantly builds your grocery cart with fresh local ingredients!
            </p>
          </div>

          <div className="pt-4 z-10">
            <button
              id="hero-ai-recipe-btn"
              onClick={onOpenAiRecipe}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>Generate AI Recipe & Cart</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

