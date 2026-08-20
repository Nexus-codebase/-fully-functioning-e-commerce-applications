import React from 'react';
import {
  LayoutGrid,
  Apple,
  Egg,
  Beef,
  Croissant,
  Wheat,
  Coffee,
  Cookie,
  Snowflake,
  SlidersHorizontal,
  Sparkles,
  Percent,
} from 'lucide-react';
import { Category } from '../types';
import { CATEGORIES } from '../data/mockProducts';

interface CategoryBarProps {
  categories?: Category[];
  selectedCategory: string;
  onSelectCategory: (id: any) => void;
  selectedDietary: string;
  onSelectDietary: (diet: any) => void;
  sortBy?: string;
  onSortChange?: (sort: any) => void;
  onSelectSort?: (sort: any) => void;
  dealsOnly?: boolean;
  onlyDeals?: boolean;
  onToggleDeals: () => void;
}

const iconMap: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  LayoutGrid: { icon: <LayoutGrid className="w-4 h-4" />, color: 'text-slate-700', bg: 'bg-slate-100' },
  Apple: { icon: <Apple className="w-4 h-4" />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  Egg: { icon: <Egg className="w-4 h-4" />, color: 'text-amber-600', bg: 'bg-amber-50' },
  Beef: { icon: <Beef className="w-4 h-4" />, color: 'text-rose-600', bg: 'bg-rose-50' },
  Croissant: { icon: <Croissant className="w-4 h-4" />, color: 'text-orange-600', bg: 'bg-orange-50' },
  Wheat: { icon: <Wheat className="w-4 h-4" />, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  Coffee: { icon: <Coffee className="w-4 h-4" />, color: 'text-amber-800', bg: 'bg-amber-50' },
  Cookie: { icon: <Cookie className="w-4 h-4" />, color: 'text-pink-600', bg: 'bg-pink-50' },
  Snowflake: { icon: <Snowflake className="w-4 h-4" />, color: 'text-cyan-600', bg: 'bg-cyan-50' },
};

const DIETARY_OPTIONS = [
  { id: 'All', label: 'All Items' },
  { id: 'Organic', label: '🌱 100% Organic' },
  { id: 'Vegan', label: '🥬 Vegan' },
  { id: 'Gluten-Free', label: '🌾 Gluten-Free' },
  { id: 'Keto', label: '🥑 Keto' },
  { id: 'Non-GMO', label: '🛡️ Non-GMO' },
];

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories = CATEGORIES,
  selectedCategory,
  onSelectCategory,
  selectedDietary,
  onSelectDietary,
  sortBy = 'featured',
  onSortChange,
  onSelectSort,
  dealsOnly,
  onlyDeals,
  onToggleDeals,
}) => {
  const activeCategories = categories && categories.length > 0 ? categories : CATEGORIES;
  const isDealsActive = dealsOnly ?? onlyDeals ?? false;
  const handleSort = onSortChange || onSelectSort || (() => {});

  return (
    <div className="bg-white border-b border-slate-200 py-3 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-3">
        {/* Category Aisles Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {activeCategories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            const meta = iconMap[cat.iconName] || {
              icon: <LayoutGrid className="w-4 h-4" />,
              color: 'text-emerald-600',
              bg: 'bg-emerald-50',
            };

            return (
              <button
                key={cat.id}
                id={`cat-btn-${cat.slug}`}
                onClick={() => onSelectCategory(cat.slug)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-slate-800 text-white' : `${meta.bg} ${meta.color}`
                  }`}
                >
                  {meta.icon}
                </span>
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {cat.itemCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dietary Filter Chips & Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
              Filter:
            </span>
            {DIETARY_OPTIONS.map((diet) => {
              const isSelected = selectedDietary.toLowerCase() === diet.id.toLowerCase();
              return (
                <button
                  key={diet.id}
                  id={`dietary-filter-${diet.id.toLowerCase()}`}
                  onClick={() => onSelectDietary(diet.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {diet.label}
                </button>
              );
            })}

            {/* Daily Deals Chip */}
            <button
              id="filter-deals-chip"
              onClick={onToggleDeals}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border flex items-center gap-1 cursor-pointer ${
                isDealsActive
                  ? 'bg-rose-50 text-rose-700 border-rose-300 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50/50 hover:text-rose-700'
              }`}
            >
              <Percent className="w-3 h-3 text-rose-500" />
              <span>On Sale Only</span>
            </button>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 ml-auto">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">Sort:</span>
            <select
              id="grocery-sort-select"
              value={sortBy}
              onChange={(e) => handleSort(e.target.value)}
              className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="featured">Featured Fresh</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated ⭐</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

