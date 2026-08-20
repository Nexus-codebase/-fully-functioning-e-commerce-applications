import React, { useState, useEffect, useCallback } from 'react';
import { Product, User, CartItem, Order, CategoryId, SortOption } from './types';
import { Navbar } from './components/Navbar';
import { CategoryBar } from './components/CategoryBar';
import { BannerHero } from './components/BannerHero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { OrderHistoryView } from './components/OrderHistoryView';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AiRecipeModal } from './components/AiRecipeModal';
import { Footer } from './components/Footer';
import { CATEGORIES } from './data/mockProducts';
import { Sparkles, ShoppingBag, SlidersHorizontal, AlertCircle, Heart } from 'lucide-react';

export default function App() {
  // Navigation View State
  const [currentView, setCurrentView] = useState<'shop' | 'orders' | 'favorites'>('shop');

  // User State
  const [user, setUser] = useState<User | null>(null);

  // Products & Filtering State
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedDietary, setSelectedDietary] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [onlyDeals, setOnlyDeals] = useState<boolean>(false);

  // Cart State (Persisted in localStorage)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('freshcart_basket');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Favorites State (Persisted in localStorage)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('freshcart_favs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Coupon State
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    description: string;
  } | null>(null);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);

  // Modals & Panels State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAiRecipeOpen, setIsAiRecipeOpen] = useState(false);
  const [selectedProductDetails, setSelectedProductDetails] = useState<Product | null>(null);
  const [justPlacedOrder, setJustPlacedOrder] = useState<Order | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sync Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('freshcart_basket', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  // Sync Favorites to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('freshcart_favs', JSON.stringify(favorites));
    } catch (e) {
      console.error(e);
    }
  }, [favorites]);

  // Check initial user auth
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.user) setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
      }
    };
    fetchMe();
  }, []);

  // Fetch Products whenever filters change
  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }
      if (selectedDietary && selectedDietary !== 'All') {
        params.append('dietary', selectedDietary);
      }
      if (sortBy) {
        params.append('sortBy', sortBy);
      }
      if (searchTerm) {
        params.append('search', searchTerm);
      }
      if (onlyDeals) {
        params.append('dealsOnly', 'true');
      }

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoadingProducts(false);
    }
  }, [selectedCategory, selectedDietary, sortBy, searchTerm, onlyDeals]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Fetch Orders
  const fetchOrders = useCallback(async () => {
    try {
      const userId = user?.id || 'all';
      const res = await fetch(`/api/orders?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Cart Operations
  const handleAddToCart = (product: Product, quantity = 1, shopperNotes?: string) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
          shopperNotes: shopperNotes !== undefined ? shopperNotes : updated[existingIndex].shopperNotes,
        };
        return updated;
      } else {
        return [...prev, { product, quantity, shopperNotes }];
      }
    });
    showToast(`Added ${product.name} to basket`);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleUpdateShopperNote = (productId: string, note: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, shopperNotes: note } : item
      )
    );
  };

  const handleAddMultipleProducts = (items: { product: Product; quantity: number }[]) => {
    items.forEach((item) => {
      handleAddToCart(item.product, item.quantity);
    });
    setIsCartOpen(true);
    showToast(`Added ${items.length} ingredients to basket!`);
  };

  // Favorites Toggle
  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      const updated = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from favorites' : 'Saved to favorites ❤️');
      return updated;
    });
  };

  // Coupon Validation
  const handleApplyCoupon = async (code: string) => {
    try {
      const subtotal = cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });

      const data = await res.json();
      if (res.ok && data.coupon) {
        setAppliedCoupon({
          code: data.coupon.code,
          discountAmount: data.coupon.discountAmount,
          description: data.coupon.description,
        });
        showToast(`Coupon ${data.coupon.code} applied! -$${data.coupon.discountAmount.toFixed(2)}`);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  // Place Order
  const handlePlaceOrder = async (orderPayload: any) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (res.ok && data.order) {
        // Clear cart
        setCartItems([]);
        setAppliedCoupon(null);
        setIsCheckoutOpen(false);

        // Update local orders list
        setOrders((prev) => [data.order, ...prev]);

        // Open Success Celebration
        setJustPlacedOrder(data.order);
        return data.order;
      }
      return null;
    } catch (err) {
      console.error('Order creation failed:', err);
      return null;
    }
  };

  // Advance Order Status (for simulation testing)
  const handleAdvanceOrderStatus = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/advance-status`, {
        method: 'POST',
      });

      const data = await res.json();
      if (res.ok && data.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
        if (trackingOrder && trackingOrder.id === orderId) {
          setTrackingOrder(data.order);
        }
        showToast(`Order status updated to: ${data.order.status.replace('_', ' ')}`);
      }
    } catch (err) {
      console.error('Failed to advance status:', err);
    }
  };

  // Reorder Basket
  const handleReorder = (order: Order) => {
    const newItems: CartItem[] = order.items.map((item) => {
      // Look up full product if available
      const fullProd = products.find((p) => p.id === item.productId) || {
        id: item.productId,
        name: item.name,
        category: 'pantry' as const,
        price: item.price,
        unit: item.unit,
        image: item.image,
        origin: 'FreshCart Supermarket',
        rating: 4.8,
        reviewsCount: 150,
        dietary: [],
        nutrition: { calories: 150, protein: '5g', carbs: '20g', fat: '2g', servingSize: '1 serving' },
        description: item.name,
        stockCount: 50,
      };

      return {
        product: fullProd,
        quantity: item.quantity,
        shopperNotes: item.shopperNotes,
      };
    });

    setCartItems(newItems);
    setIsCartOpen(true);
    showToast(`Re-added ${order.items.length} products to your basket!`);
  };

  // Update User Profile
  const handleUpdateProfile = async (updatedData: Partial<User>) => {
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        showToast('Profile updated!');
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      showToast('Logged out successfully');
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered products for display if in 'favorites' view
  const displayedProducts = currentView === 'favorites'
    ? products.filter((p) => favorites.includes(p.id))
    : products;

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-emerald-200">
      {/* Top Navbar */}
      <Navbar
        user={user}
        cartCount={totalCartCount}
        favoritesCount={favorites.length}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenOrders={() => setCurrentView('orders')}
        onOpenAiRecipe={() => setIsAiRecipeOpen(true)}
        onOpenFavorites={() => setCurrentView('favorites')}
        onLogout={handleLogout}
        onLogoClick={() => {
          setCurrentView('shop');
          setSelectedCategory('all');
          setSelectedDietary('All');
          setOnlyDeals(false);
          setSearchTerm('');
        }}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {/* Toast Floating Alert */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {currentView === 'shop' && (
          <>
            {/* Promo & AI Hero Banner */}
            {!searchTerm && (
              <BannerHero
                onOpenAiRecipe={() => setIsAiRecipeOpen(true)}
                onFilterDeals={() => {
                  setOnlyDeals(true);
                  setSelectedCategory('all');
                }}
              />
            )}

            {/* Category / Dietary Navigation Bar */}
            <CategoryBar
              categories={CATEGORIES}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                setOnlyDeals(false);
              }}
              selectedDietary={selectedDietary}
              onSelectDietary={setSelectedDietary}
              sortBy={sortBy}
              onSelectSort={setSortBy}
              onlyDeals={onlyDeals}
              onToggleDeals={() => setOnlyDeals(!onlyDeals)}
            />

            {/* Product Grid Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-lg sm:text-xl text-slate-900 capitalize">
                    {onlyDeals
                      ? '⚡ Weekly Supermarket Deals'
                      : selectedCategory === 'all'
                      ? 'All Grocery Aisles'
                      : `${selectedCategory} Aisle`}
                  </h2>
                  <span className="text-xs text-slate-400 font-medium">
                    ({displayedProducts.length} {displayedProducts.length === 1 ? 'product' : 'products'})
                  </span>
                </div>

                {onlyDeals && (
                  <button
                    onClick={() => setOnlyDeals(false)}
                    className="text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
                  >
                    View All Products
                  </button>
                )}
              </div>

              {loadingProducts ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 py-8">
                  {[...Array(10)].map((_, i) => (
                    <div
                      key={i}
                      className="bg-white rounded-3xl border border-slate-100 p-4 h-64 animate-pulse flex flex-col justify-between shadow-xs"
                    >
                      <div className="bg-slate-100 rounded-2xl aspect-square w-full" />
                      <div className="space-y-2 mt-2">
                        <div className="bg-slate-100 h-4 rounded-full w-3/4" />
                        <div className="bg-slate-100 h-3 rounded-full w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : displayedProducts.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center space-y-3 my-6 shadow-xs">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-base text-slate-800">No products match your filter</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Try searching for another grocery keyword or removing active dietary filters.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedDietary('All');
                      setSearchTerm('');
                      setOnlyDeals(false);
                    }}
                    className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4.5">
                  {displayedProducts.map((product) => {
                    const cartItem = cartItems.find((i) => i.product.id === product.id);
                    const quantityInCart = cartItem ? cartItem.quantity : 0;
                    const isFavorite = favorites.includes(product.id);

                    return (
                      <ProductCard
                        key={product.id}
                        product={product}
                        quantityInCart={quantityInCart}
                        isFavorite={isFavorite}
                        onAddToCart={(p) => handleAddToCart(p, 1)}
                        onUpdateQuantity={handleUpdateQuantity}
                        onToggleFavorite={handleToggleFavorite}
                        onOpenDetails={setSelectedProductDetails}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Favorites View */}
        {currentView === 'favorites' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
                  <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                  <span>Your Saved Favorites</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Quickly re-stock your household essentials and preferred organic brands.
                </p>
              </div>
              <button
                onClick={() => setCurrentView('shop')}
                className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                ← Back to Aisles
              </button>
            </div>

            {displayedProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center space-y-3 shadow-xs">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 mx-auto">
                  <Heart className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-base text-slate-800">No favorite items saved yet</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Tap the heart icon on any product card in the aisles to quickly access them here.
                </p>
                <button
                  onClick={() => setCurrentView('shop')}
                  className="px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                >
                  Explore Grocery Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4.5">
                {displayedProducts.map((product) => {
                  const cartItem = cartItems.find((i) => i.product.id === product.id);
                  const quantityInCart = cartItem ? cartItem.quantity : 0;
                  const isFavorite = favorites.includes(product.id);

                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantityInCart={quantityInCart}
                      isFavorite={isFavorite}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                      onUpdateQuantity={handleUpdateQuantity}
                      onToggleFavorite={handleToggleFavorite}
                      onOpenDetails={setSelectedProductDetails}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Order History View */}
        {currentView === 'orders' && (
          <OrderHistoryView
            orders={orders}
            onSelectOrder={(order) => setTrackingOrder(order)}
            onReorder={handleReorder}
            onBackToShop={() => setCurrentView('shop')}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onUpdateShopperNote={handleUpdateShopperNote}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={handleRemoveCoupon}
      />

      {/* Product Quick-View Modal */}
      <ProductModal
        product={selectedProductDetails}
        quantityInCart={
          selectedProductDetails
            ? cartItems.find((i) => i.product.id === selectedProductDetails.id)?.quantity || 0
            : 0
        }
        isFavorite={selectedProductDetails ? favorites.includes(selectedProductDetails.id) : false}
        onClose={() => setSelectedProductDetails(null)}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        user={user}
        cartItems={cartItems}
        appliedCoupon={appliedCoupon}
        onPlaceOrder={handlePlaceOrder}
        onOpenAuth={() => {
          setIsCheckoutOpen(false);
          setIsAuthOpen(true);
        }}
      />

      {/* Order Confirmed Success Modal */}
      <OrderSuccessModal
        order={justPlacedOrder}
        onClose={() => setJustPlacedOrder(null)}
        onTrackOrder={(order) => {
          setJustPlacedOrder(null);
          setTrackingOrder(order);
        }}
      />

      {/* Live Order Tracker Modal */}
      <OrderTrackingModal
        order={trackingOrder}
        onClose={() => setTrackingOrder(null)}
        onAdvanceStatus={handleAdvanceOrderStatus}
        onReorder={handleReorder}
      />

      {/* User Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          showToast(`Welcome back, ${loggedUser.name}!`);
        }}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onUpdateProfile={handleUpdateProfile}
      />

      {/* AI Recipe Assistant Modal */}
      <AiRecipeModal
        isOpen={isAiRecipeOpen}
        onClose={() => setIsAiRecipeOpen(false)}
        onAddProductsToCart={handleAddMultipleProducts}
      />
    </div>
  );
}
