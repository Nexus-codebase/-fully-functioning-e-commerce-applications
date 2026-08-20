import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { PRODUCTS, CATEGORIES, DELIVERY_SLOTS, PROMO_CODES } from './src/data/mockProducts.ts';
import { Product, Order, User, OrderStatus } from './src/types.ts';

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-Memory Database store for users and orders
const usersStore: Map<string, User & { passwordHash?: string }> = new Map();
const ordersStore: Map<string, Order> = new Map();

// Seed a default demo user
const demoUser: User & { passwordHash?: string } = {
  id: 'user-demo-1',
  email: 'renegade.talent2@gmail.com',
  name: 'Alex Johnson',
  phone: '+1 (555) 234-5678',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  provider: 'google',
  addresses: [
    {
      id: 'addr-1',
      label: 'Home Apartment',
      street: '742 Evergreen Terrace',
      aptSuite: 'Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      zip: '94110',
      gateCode: '#4589',
      deliveryNotes: 'Leave with concierge or ring bell 4B',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Design Studio / Office',
      street: '500 Howard Street',
      aptSuite: 'Floor 3',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      gateCode: '',
      deliveryNotes: 'Drop off at front desk reception',
      isDefault: false,
    },
  ],
  dietaryPreferences: ['Organic', 'Gluten-Free'],
  favoriteProductIds: ['prod-1', 'prod-9', 'prod-15', 'prod-24'],
  createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  passwordHash: 'demopass123',
};
usersStore.set(demoUser.id, demoUser);
usersStore.set(demoUser.email.toLowerCase(), demoUser);

// Seed an initial sample order in history for the demo user
const sampleOrder: Order = {
  id: 'ord-100234',
  orderNumber: 'FC-89421',
  userId: demoUser.id,
  userEmail: demoUser.email,
  userName: demoUser.name,
  items: [
    {
      productId: 'prod-1',
      name: 'Organic Honeycrisp Apples',
      price: 3.49,
      quantity: 2,
      unit: 'per lb (~2-3 apples)',
      image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
      shopperNotes: 'Please choose firm, crisp apples',
    },
    {
      productId: 'prod-9',
      name: 'Pasture-Raised Grade A Large Eggs (Dozen)',
      price: 5.49,
      quantity: 1,
      unit: '12 count carton',
      image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80',
    },
    {
      productId: 'prod-24',
      name: 'Cold-Pressed Extra Virgin Olive Oil',
      price: 12.99,
      quantity: 1,
      unit: '16.9 fl oz (500ml) dark glass bottle',
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    },
  ],
  subtotal: 25.46,
  discountAmount: 5.09,
  couponCode: 'FRESH20',
  deliveryFee: 0.0,
  serviceFee: 1.99,
  tipAmount: 4.0,
  tax: 2.16,
  total: 28.52,
  status: 'delivered',
  deliveryAddress: demoUser.addresses[0],
  deliverySlot: DELIVERY_SLOTS[1],
  contactlessDelivery: true,
  paymentMethod: {
    type: 'card',
    brand: 'Visa',
    last4: '4242',
  },
  shopper: {
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    rating: 4.95,
    phone: '+1 (555) 789-0123',
  },
  driver: {
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    vehicle: 'Electric Cargo Van #12',
    rating: 4.98,
    phone: '+1 (555) 321-4567',
  },
  estimatedDeliveryTime: 'Delivered yesterday at 3:15 PM',
  timeline: [
    { status: 'placed', label: 'Order Confirmed', timestamp: 'Yesterday 1:40 PM', completed: true },
    { status: 'picking', label: 'Personal Shopper Hand-picked Items', timestamp: 'Yesterday 2:10 PM', completed: true },
    { status: 'packed', label: 'Packed in Temperature Controlled Totes', timestamp: 'Yesterday 2:35 PM', completed: true },
    { status: 'out_for_delivery', label: 'Driver Marcus En Route', timestamp: 'Yesterday 2:50 PM', completed: true },
    { status: 'delivered', label: 'Delivered at Doorstep (Photo verified)', timestamp: 'Yesterday 3:15 PM', completed: true },
  ],
  createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
};
ordersStore.set(sampleOrder.id, sampleOrder);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // =================== REST API ENDPOINTS =================== //

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'FreshCart Grocery REST API', timestamp: new Date().toISOString() });
  });

  // Get all categories
  app.get('/api/categories', (req, res) => {
    res.json(CATEGORIES);
  });

  // Get products with search, category, dietary, sort filters
  app.get('/api/products', (req, res) => {
    const { category, search, dietary, deals, sort } = req.query;
    let results = [...PRODUCTS];

    if (category && category !== 'all') {
      results = results.filter((p) => p.categorySlug === category);
    }

    if (dietary && dietary !== 'all') {
      results = results.filter((p) => p.dietary.some((d) => d.toLowerCase() === (dietary as string).toLowerCase()));
    }

    if (deals === 'true') {
      results = results.filter((p) => p.isDailyDeal || (p.originalPrice && p.originalPrice > p.price));
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase().trim();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q) ||
          p.dietary.some((d) => d.toLowerCase().includes(q))
      );
    }

    if (sort) {
      if (sort === 'price_asc') {
        results.sort((a, b) => a.price - b.price);
      } else if (sort === 'price_desc') {
        results.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating') {
        results.sort((a, b) => b.rating - a.rating);
      } else if (sort === 'popular') {
        results.sort((a, b) => b.reviewsCount - a.reviewsCount);
      }
    }

    res.json({
      total: results.length,
      products: results,
    });
  });

  // Get single product
  app.get('/api/products/:id', (req, res) => {
    const product = PRODUCTS.find((p) => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  });

  // User Auth - Register
  app.post('/api/auth/register', (req, res) => {
    const { email, name, password, phone } = req.body;
    if (!email || !name || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const lowerEmail = email.toLowerCase().trim();
    if (usersStore.has(lowerEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const newUser: User & { passwordHash?: string } = {
      id: `user-${Date.now()}`,
      email: lowerEmail,
      name: name.trim(),
      phone: phone || '',
      provider: 'local',
      addresses: [
        {
          id: `addr-${Date.now()}`,
          label: 'Default Address',
          street: '123 Market St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94103',
          isDefault: true,
        },
      ],
      dietaryPreferences: [],
      favoriteProductIds: [],
      createdAt: new Date().toISOString(),
      passwordHash: password,
    };

    usersStore.set(newUser.id, newUser);
    usersStore.set(lowerEmail, newUser);

    const { passwordHash, ...safeUser } = newUser;
    res.status(201).json({ user: safeUser, token: `jwt-token-${newUser.id}` });
  });

  // User Auth - Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const lowerEmail = email.toLowerCase().trim();
    const user = usersStore.get(lowerEmail);

    if (!user || user.passwordHash !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { passwordHash, ...safeUser } = user;
    res.json({ user: safeUser, token: `jwt-token-${user.id}` });
  });

  // Social Login (Google / Apple / Facebook 1-click)
  app.post('/api/auth/social', (req, res) => {
    const { provider, email, name, avatar } = req.body;
    const lowerEmail = (email || 'shopper@google.com').toLowerCase();

    let user = usersStore.get(lowerEmail);
    if (!user) {
      user = {
        id: `user-social-${Date.now()}`,
        email: lowerEmail,
        name: name || 'Google Shopper',
        avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        provider: provider || 'google',
        addresses: [
          {
            id: `addr-${Date.now()}`,
            label: 'Home Address',
            street: '100 California Street',
            aptSuite: 'Suite 1200',
            city: 'San Francisco',
            state: 'CA',
            zip: '94111',
            gateCode: '9921',
            isDefault: true,
          },
        ],
        dietaryPreferences: ['Organic'],
        favoriteProductIds: ['prod-1', 'prod-4'],
        createdAt: new Date().toISOString(),
      };
      usersStore.set(user.id, user);
      usersStore.set(lowerEmail, user);
    }

    const { passwordHash, ...safeUser } = user;
    res.json({ user: safeUser, token: `jwt-token-${user.id}` });
  });

  // Update profile
  app.post('/api/auth/update-profile', (req, res) => {
    const { userId, addresses, dietaryPreferences, phone, name } = req.body;
    const user = usersStore.get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (addresses) user.addresses = addresses;
    if (dietaryPreferences) user.dietaryPreferences = dietaryPreferences;
    if (phone) user.phone = phone;
    if (name) user.name = name;

    usersStore.set(user.id, user);
    usersStore.set(user.email.toLowerCase(), user);

    const { passwordHash, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  // Toggle favorite product
  app.post('/api/auth/toggle-favorite', (req, res) => {
    const { userId, productId } = req.body;
    const user = usersStore.get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.favoriteProductIds.includes(productId)) {
      user.favoriteProductIds = user.favoriteProductIds.filter((id) => id !== productId);
    } else {
      user.favoriteProductIds.push(productId);
    }

    usersStore.set(user.id, user);
    const { passwordHash, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  // Validate Promo Coupon
  app.post('/api/coupons/validate', (req, res) => {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Coupon code is required' });
    }

    const cleanCode = code.toUpperCase().trim();
    const coupon = PROMO_CODES[cleanCode];

    if (!coupon) {
      return res.status(404).json({ valid: false, error: 'Invalid coupon code. Try FRESH20 or ORGANIC10' });
    }

    if (subtotal < coupon.minSpend) {
      return res.status(400).json({
        valid: false,
        error: `Minimum order amount of $${coupon.minSpend.toFixed(2)} required for code ${cleanCode}`,
      });
    }

    let discount = 0;
    if (coupon.discountPercent) {
      discount = (subtotal * coupon.discountPercent) / 100;
    } else if (coupon.discountFixed) {
      discount = Math.min(subtotal, coupon.discountFixed);
    }

    res.json({
      valid: true,
      code: cleanCode,
      discountAmount: Number(discount.toFixed(2)),
      description: coupon.description,
    });
  });

  // Create Stripe payment intent simulation
  app.post('/api/create-payment-intent', (req, res) => {
    const { amount, currency = 'usd' } = req.body;
    const clientSecret = `pi_mock_${Date.now()}_secret_${Math.random().toString(36).substring(2, 10)}`;
    res.json({
      clientSecret,
      amount,
      currency,
      status: 'requires_payment_method',
    });
  });

  // Get orders for user
  app.get('/api/orders', (req, res) => {
    const { userId } = req.query;
    let ordersList = Array.from(ordersStore.values());
    if (userId) {
      ordersList = ordersList.filter((o) => o.userId === userId || o.userEmail.toLowerCase() === (userId as string).toLowerCase());
    }
    // Sort newest first
    ordersList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(ordersList);
  });

  // Get single order
  app.get('/api/orders/:id', (req, res) => {
    const order = ordersStore.get(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  });

  // Create new order
  app.post('/api/orders', (req, res) => {
    const {
      userId,
      userEmail,
      userName,
      items,
      subtotal,
      discountAmount = 0,
      couponCode,
      deliveryFee = 1.99,
      serviceFee = 1.99,
      tipAmount = 3.0,
      deliveryAddress,
      deliverySlot,
      contactlessDelivery = true,
      paymentMethod,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Cannot place an empty order' });
    }

    const calculatedTax = Number(((subtotal - discountAmount) * 0.085).toFixed(2));
    const calculatedTotal = Number((subtotal - discountAmount + deliveryFee + serviceFee + tipAmount + calculatedTax).toFixed(2));

    const now = new Date();
    const orderId = `ord-${Date.now()}`;
    const orderNum = `FC-${Math.floor(10000 + Math.random() * 90000)}`;

    const newOrder: Order = {
      id: orderId,
      orderNumber: orderNum,
      userId: userId || 'guest',
      userEmail: userEmail || 'guest@freshcart.com',
      userName: userName || 'Valued Shopper',
      items,
      subtotal,
      discountAmount,
      couponCode,
      deliveryFee,
      serviceFee,
      tipAmount,
      tax: calculatedTax,
      total: calculatedTotal,
      status: 'placed',
      deliveryAddress: deliveryAddress || {
        id: 'addr-default',
        label: 'Delivery Address',
        street: '123 Main St',
        city: 'San Francisco',
        state: 'CA',
        zip: '94105',
        isDefault: true,
      },
      deliverySlot: deliverySlot || DELIVERY_SLOTS[0],
      contactlessDelivery,
      paymentMethod: paymentMethod || { type: 'card', brand: 'Visa', last4: '4242' },
      shopper: {
        name: 'Sarah Chen',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        rating: 4.97,
        phone: '+1 (555) 432-8901',
      },
      driver: {
        name: 'David Miller',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        vehicle: 'Eco Hybrid Prius (White) #77',
        rating: 4.96,
        phone: '+1 (555) 987-6543',
      },
      estimatedDeliveryTime: 'Today at ' + new Date(Date.now() + 45 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timeline: [
        { status: 'placed', label: 'Order Confirmed & Received', timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), completed: true },
        { status: 'picking', label: 'Assigned to Shopper Sarah Chen', timestamp: 'In progress', completed: false },
        { status: 'packed', label: 'Quality Inspected & Packed', timestamp: 'Pending', completed: false },
        { status: 'out_for_delivery', label: 'Driver En Route', timestamp: 'Pending', completed: false },
        { status: 'delivered', label: 'Delivery at Doorstep', timestamp: 'Pending', completed: false },
      ],
      createdAt: now.toISOString(),
    };

    ordersStore.set(orderId, newOrder);
    res.status(201).json(newOrder);
  });

  // Advance Order Status (for testing & interactive live delivery simulation)
  app.post('/api/orders/:id/advance-status', (req, res) => {
    const order = ordersStore.get(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const statuses: OrderStatus[] = ['placed', 'picking', 'packed', 'out_for_delivery', 'delivered'];
    const currentIndex = statuses.indexOf(order.status);
    if (currentIndex < statuses.length - 1) {
      order.status = statuses[currentIndex + 1];
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Update timeline step
      order.timeline = order.timeline.map((step, idx) => {
        if (idx <= currentIndex + 1) {
          return {
            ...step,
            completed: true,
            timestamp: step.completed ? step.timestamp : nowStr,
          };
        }
        return step;
      });

      ordersStore.set(order.id, order);
    }

    res.json(order);
  });

  // AI Meal Planner & Recipe-to-Cart Assistant (Powered by Gemini)
  app.post('/api/ai/recipe-suggest', async (req, res) => {
    try {
      const { mealIdea, dietary, servings = 2, maxPrepTime = 30 } = req.body;

      // Extract available product names from our grocery catalog for smart mapping
      const availableCatalog = PRODUCTS.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        unit: p.unit,
      }));

      const prompt = `You are an expert chef and grocery shopping assistant for FreshCart Supermarket.
A customer is asking for a meal recipe based on: "${mealIdea || 'Healthy and flavorful weeknight dinner'}".
Dietary preference: ${dietary || 'Any'}
Target servings: ${servings}
Max cooking time: ${maxPrepTime} minutes.

Here is the inventory of fresh products available in our store:
${JSON.stringify(availableCatalog)}

Generate a complete, delicious recipe. Crucially, match each ingredient needed to one of the products available in our store using its matchedProductId whenever possible so the customer can 1-click add ingredients to their grocery cart!`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Catchy and appealing recipe name' },
              description: { type: Type.STRING, description: '1-2 sentence culinary overview of the dish' },
              prepTime: { type: Type.STRING, description: 'e.g. 10 mins' },
              cookTime: { type: Type.STRING, description: 'e.g. 20 mins' },
              servings: { type: Type.INTEGER },
              caloriesPerServing: { type: Type.INTEGER },
              difficulty: { type: Type.STRING, description: 'Easy, Medium, or Chef' },
              dietaryTags: { type: Type.ARRAY, items: { type: Type.STRING } },
              ingredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    quantity: { type: Type.STRING },
                    matchedProductId: { type: Type.STRING, description: 'ID of the product in our store if matching, or empty' },
                  },
                  required: ['name', 'quantity'],
                },
              },
              instructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Step-by-step clear cooking instructions',
              },
            },
            required: ['title', 'description', 'prepTime', 'cookTime', 'servings', 'ingredients', 'instructions'],
          },
        },
      });

      if (!response.text) {
        throw new Error('No response from Gemini');
      }

      const recipeData = JSON.parse(response.text);

      // Attach matched product details
      let totalCost = 0;
      recipeData.ingredients = recipeData.ingredients.map((ing: any) => {
        if (ing.matchedProductId) {
          const matched = PRODUCTS.find((p) => p.id === ing.matchedProductId);
          if (matched) {
            totalCost += matched.price;
            return { ...ing, matchedProduct: matched };
          }
        }
        return ing;
      });
      recipeData.estimatedTotalCost = Number(totalCost.toFixed(2));

      res.json({ recipe: recipeData });
    } catch (err: any) {
      console.error('AI Recipe generation error:', err);
      // Provide an inspiring fallback recipe if API key is not ready or rate-limited
      const fallbackRecipe = {
        title: 'Pan-Seared Sockeye Salmon with Lemon-Basil Brown Jasmine Rice',
        description: 'Crispy skin wild Alaskan salmon served over fluffy organic jasmine brown rice tossed with fresh Italian basil and cold-pressed extra virgin olive oil.',
        prepTime: '10 mins',
        cookTime: '15 mins',
        servings: 2,
        caloriesPerServing: 520,
        difficulty: 'Easy',
        dietaryTags: ['Gluten-Free', 'High-Protein', 'Omega-3 Rich', 'Organic'],
        ingredients: [
          { name: 'Wild Alaskan Sockeye Salmon Fillet', quantity: '1 lb', matchedProductId: 'prod-15', matchedProduct: PRODUCTS.find((p) => p.id === 'prod-15') },
          { name: 'Organic Jasmine Brown Rice', quantity: '1 cup', matchedProductId: 'prod-25', matchedProduct: PRODUCTS.find((p) => p.id === 'prod-25') },
          { name: 'Cold-Pressed Extra Virgin Olive Oil', quantity: '2 tbsp', matchedProductId: 'prod-24', matchedProduct: PRODUCTS.find((p) => p.id === 'prod-24') },
          { name: 'Fresh Italian Basil Bunch', quantity: '1/2 bunch', matchedProductId: 'prod-7', matchedProduct: PRODUCTS.find((p) => p.id === 'prod-7') },
          { name: 'Heirloom Cherry Tomatoes', quantity: '1 cup', matchedProductId: 'prod-5', matchedProduct: PRODUCTS.find((p) => p.id === 'prod-5') },
        ],
        instructions: [
          'Rinse the organic jasmine brown rice and cook in 2 cups of boiling water for 25 minutes until tender and fluffy.',
          'Pat the wild Alaskan salmon fillets dry with paper towels and season with sea salt and cracked black pepper.',
          'Heat 1 tbsp cold-pressed olive oil in a skillet over medium-high heat. Place salmon skin-side down and sear for 4 minutes until crisp.',
          'Flip the salmon and sear the other side for 3 minutes until medium rare or cooked to your preference.',
          'In the last 2 minutes, toss the cherry tomatoes into the skillet to lightly blister.',
          'Fluff the rice, gently fold in chopped fresh basil and a drizzle of olive oil, and serve warm with the seared salmon.',
        ],
        estimatedTotalCost: 38.25,
      };
      res.json({ recipe: fallbackRecipe });
    }
  });

  // =================== VITE SERVING MIDDLEWARE =================== //

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FreshCart Grocery Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
