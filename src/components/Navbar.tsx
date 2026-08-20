import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  MapPin,
  Sparkles,
  User as UserIcon,
  Clock,
  Heart,
  ChevronDown,
  X,
  Tag,
  LogOut,
} from 'lucide-react';
import { User, CartItem } from '../types';

interface NavbarProps {
  user: User | null;
  cartCount?: number;
  cartItems?: CartItem[];
  favoritesCount: number;
  searchTerm?: string;
  searchQuery?: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenOrders: () => void;
  onOpenAiRecipe: () => void;
  onOpenFavorites?: () => void;
  onOpenAddressSelector?: () => void;
  onSelectCategory?: (cat: string) => void;
  onToggleDeals?: () => void;
  dealsOnly?: boolean;
  onLogout: () => void;
  onLogoClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  cartCount = 0,
  cartItems = [],
  favoritesCount,
  searchTerm,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenAuth,
  onOpenProfile,
  onOpenOrders,
  onOpenAiRecipe,
  onOpenFavorites,
  onOpenAddressSelector,
  onSelectCategory,
  onToggleDeals,
  dealsOnly,
  onLogout,
  onLogoClick,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const activeSearch = searchTerm !== undefined ? searchTerm : searchQuery || '';
  const totalCount = cartCount || (cartItems.reduce((sum, item) => sum + item.quantity, 0));
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const handleBrandClick = () => {
    if (onLogoClick) {
      onLogoClick();
    } else if (onSelectCategory) {
      onSelectCategory('all');
      onSearchChange('');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top micro banner */}
      <div className="bg-emerald-900 text-emerald-100 text-xs py-1.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="bg-emerald-500 text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-xs">
              Summer Special
            </span>
            <span className="text-slate-200">
              Free Express Delivery on organic orders over $35 with code <strong className="text-white font-bold">FRESH20</strong>
            </span>
          </div>
          <div className="flex items-center gap-4 text-emerald-200 hidden sm:flex text-[11px]">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> Supermarket Open 7 AM - 11 PM
            </span>
            <span className="text-emerald-500">•</span>
            <span>100% Farm Freshness Guarantee</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5">
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-4">
            <button
              id="brand-logo-btn"
              onClick={handleBrandClick}
              className="flex items-center gap-2.5 text-left group focus:outline-hidden"
            >
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs group-hover:bg-emerald-600 transition-colors">
                F
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-slate-800 group-hover:text-emerald-600 transition-colors">FreshCart</span>
              </div>
            </button>

            {/* Address Selector Pill */}
            <button
              id="delivery-address-btn"
              onClick={onOpenAddressSelector || onOpenProfile}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-600 text-xs font-medium transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Deliver to</span>
              <span className="text-emerald-600 font-semibold truncate max-w-[120px]">
                {defaultAddress ? `${defaultAddress.city}` : 'Downtown'}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </div>

          {/* Search Input Bar with Sleek styling */}
          <div className="flex-1 max-w-md mx-2 sm:mx-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="main-grocery-search"
                type="text"
                value={activeSearch}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search fresh groceries..."
                className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-9 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
              {activeSearch && (
                <button
                  id="clear-search-btn"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Action Navigation Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* AI Recipe Assistant Button */}
            <button
              id="ai-recipe-btn"
              onClick={onOpenAiRecipe}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-all shadow-xs"
              title="AI Chef Recipe Builder"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500 animate-pulse" />
              <span className="hidden md:inline">AI Recipe Chef</span>
              <span className="md:hidden text-xs">Chef</span>
            </button>

            {/* Orders Nav Link */}
            <button
              id="orders-nav-btn"
              onClick={onOpenOrders}
              className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Orders</span>
            </button>

            {/* Favorites Link */}
            {onOpenFavorites && (
              <button
                id="favorites-nav-btn"
                onClick={onOpenFavorites}
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors relative"
                title="Saved Favorites"
              >
                <Heart className={`w-4 h-4 ${favoritesCount > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
                {favoritesCount > 0 && (
                  <span className="text-xs font-bold text-slate-700">({favoritesCount})</span>
                )}
              </button>
            )}

            {/* User Account / Profile */}
            {user ? (
              <div className="relative">
                <button
                  id="user-menu-trigger-btn"
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-slate-200 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold text-slate-600 border border-slate-200">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                    )}
                  </div>
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenProfile();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-slate-400" /> Profile & Addresses
                    </button>
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenOrders();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                    >
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> Order History & Receipts
                    </button>
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenAiRecipe();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-amber-700 hover:bg-amber-50 flex items-center gap-2 font-medium"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" /> AI Recipe Meal Planner
                    </button>
                    <div className="border-t border-slate-100 my-1"></div>
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="sign-in-nav-btn"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Sleek Shopping Cart Trigger */}
            <button
              id="shopping-cart-nav-btn"
              onClick={onOpenCart}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-emerald-200/50 relative cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {totalCount > 0 && (
                  <span className="absolute -top-2 -right-2.5 bg-slate-900 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full border border-white">
                    {totalCount}
                  </span>
                )}
              </div>
              {cartSubtotal > 0 && (
                <span className="font-bold hidden sm:inline">
                  ${cartSubtotal.toFixed(2)}
                </span>
              )}
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
