export interface Product {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  originalPrice?: number;
  unit: string; // e.g. "per lb", "16 oz", "each", "bunch"
  image: string;
  description: string;
  dietary: ('Organic' | 'Vegan' | 'Gluten-Free' | 'Keto' | 'Non-GMO' | 'Dairy-Free' | 'Nut-Free')[];
  origin: string;
  inStock: boolean;
  stockCount: number;
  rating: number;
  reviewsCount: number;
  nutrition: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
    fiber?: string;
    servingSize: string;
  };
  ingredients?: string[];
  isFeatured?: boolean;
  isDailyDeal?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  shopperNotes?: string;
}

export type CategoryId = string;
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  itemCount: number;
  color: string;
}

export interface UserAddress {
  id: string;
  label: string; // "Home", "Work", "Apartment"
  street: string;
  aptSuite?: string;
  city: string;
  state: string;
  zip: string;
  gateCode?: string;
  deliveryNotes?: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  provider: 'local' | 'google' | 'apple' | 'facebook';
  addresses: UserAddress[];
  dietaryPreferences: string[];
  savedPaymentMethods?: {
    id: string;
    brand: 'visa' | 'mastercard' | 'amex';
    last4: string;
    expMonth: number;
    expYear: number;
  }[];
  favoriteProductIds: string[];
  createdAt: string;
}

export interface DeliverySlot {
  id: string;
  title: string;
  timeWindow: string;
  fee: number;
  isExpress?: boolean;
  available: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  image: string;
  shopperNotes?: string;
}

export type OrderStatus = 'placed' | 'picking' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  deliveryFee: number;
  serviceFee: number;
  tipAmount: number;
  tax: number;
  total: number;
  status: OrderStatus;
  deliveryAddress: UserAddress;
  deliverySlot: DeliverySlot;
  contactlessDelivery: boolean;
  paymentMethod: {
    type: 'card' | 'apple_pay' | 'google_pay' | 'cash';
    brand?: string;
    last4?: string;
  };
  shopper?: {
    name: string;
    avatar: string;
    rating: number;
    phone: string;
  };
  driver?: {
    name: string;
    avatar: string;
    vehicle: string;
    rating: number;
    phone: string;
  };
  estimatedDeliveryTime: string;
  timeline: {
    status: OrderStatus;
    label: string;
    timestamp: string;
    completed: boolean;
  }[];
  createdAt: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: string;
  matchedProductId?: string;
  matchedProduct?: Product;
}

export interface AiRecipe {
  title: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  caloriesPerServing: number;
  difficulty: 'Easy' | 'Medium' | 'Chef';
  dietaryTags: string[];
  ingredients: RecipeIngredient[];
  instructions: string[];
  estimatedTotalCost: number;
}
