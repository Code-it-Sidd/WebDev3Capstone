import { DEMO_CATEGORIES, DEMO_PRODUCTS } from './demoCatalog';

const KEYS = {
  users: 'shophub_demo_users',
  categories: 'shophub_demo_categories',
  products: 'shophub_demo_products',
  orders: 'shophub_demo_orders',
};

const DEFAULT_USERS = [
  {
    _id: 'user-admin-1',
    name: 'Store Administrator',
    email: 'admin@shophub.com',
    password: 'admin123',
    role: 'admin',
    addresses: [
      {
        fullName: 'ShopHub HQ',
        addressLine: '100 Silicon Way, Tech Park',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94107',
        phone: '+1 555-0199',
        isDefault: true,
      },
    ],
    wishlist: [],
  },
  {
    _id: 'user-customer-1',
    name: 'Alex Morgan',
    email: 'alex@example.com',
    password: 'alex123',
    role: 'customer',
    addresses: [
      {
        fullName: 'Alex Morgan',
        addressLine: '42 Baker Street, Apt 3B',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        phone: '+1 555-0144',
        isDefault: true,
      },
    ],
    wishlist: ['prod-1'],
  },
];

const DEFAULT_ORDERS = [
  {
    _id: 'ord-demo-1001',
    customer: { _id: 'user-customer-1', name: 'Alex Morgan', email: 'alex@example.com' },
    orderItems: [
      {
        product: 'prod-1',
        title: DEMO_PRODUCTS[0].title,
        quantity: 1,
        price: DEMO_PRODUCTS[0].price,
        selectedVariant: 'Color: Matte Black',
        image: DEMO_PRODUCTS[0].images[0],
      },
    ],
    shippingAddress: DEFAULT_USERS[1].addresses[0],
    paymentMethod: 'Mock Credit Card',
    paymentResult: { id: 'DEMO_TXN_1001', status: 'Completed', updateTime: new Date().toISOString() },
    itemsPrice: DEMO_PRODUCTS[0].price,
    taxPrice: Number((DEMO_PRODUCTS[0].price * 0.08).toFixed(2)),
    shippingPrice: 0,
    totalPrice: Number((DEMO_PRODUCTS[0].price * 1.08).toFixed(2)),
    isPaid: true,
    paidAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    orderStatus: 'Shipped',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted localStorage
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return JSON.parse(JSON.stringify(fallback));
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function makeError(status, message) {
  const err = new Error(message);
  err.response = { status, data: { message } };
  return err;
}

function getCurrentUser(users) {
  try {
    const raw = localStorage.getItem('userInfo');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return users.find((u) => u._id === parsed._id) || null;
  } catch {
    return null;
  }
}

function safeUserPayload(user, token) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
    token: token || `demo-jwt-${user._id}`,
  };
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

export async function handleDemoRequest(config) {
  const method = (config.method || 'get').toLowerCase();
  const rawUrl = config.url || '';
  const [pathPart, queryPart] = rawUrl.split('?');
  const path = pathPart.startsWith('http') ? new URL(pathPart).pathname : pathPart;
  const params = new URLSearchParams(queryPart || '');
  const body = parseBody(config.data);

  const users = readStore(KEYS.users, DEFAULT_USERS);
  const categories = readStore(KEYS.categories, DEMO_CATEGORIES);
  const products = readStore(KEYS.products, DEMO_PRODUCTS);
  const orders = readStore(KEYS.orders, DEFAULT_ORDERS);
  const currentUser = getCurrentUser(users);

  // --- AUTH ---
  if (path === '/api/auth/login' && method === 'post') {
    const email = (body.email || '').trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === email && u.password === body.password);
    if (!user) throw makeError(401, 'Invalid email or password');
    return { status: 200, data: safeUserPayload(user), config };
  }

  if (path === '/api/auth/register' && method === 'post') {
    const email = (body.email || '').trim().toLowerCase();
    if (!body.name || !email || !body.password) {
      throw makeError(400, 'Please provide all required fields (name, email, password)');
    }
    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw makeError(400, 'User with this email already exists');
    }
    const newUser = {
      _id: `user-${Date.now()}`,
      name: body.name.trim(),
      email,
      password: body.password,
      role: body.role === 'admin' ? 'admin' : 'customer',
      addresses: [],
      wishlist: [],
    };
    users.push(newUser);
    writeStore(KEYS.users, users);
    return { status: 201, data: safeUserPayload(newUser), config };
  }

  if (path === '/api/auth/profile' && method === 'get') {
    if (!currentUser) throw makeError(401, 'Not authorized');
    const populatedWishlist = (currentUser.wishlist || [])
      .map((id) => products.find((p) => p._id === id))
      .filter(Boolean);
    return {
      status: 200,
      data: { ...safeUserPayload(currentUser), wishlist: populatedWishlist },
      config,
    };
  }

  if (path === '/api/auth/profile' && method === 'put') {
    if (!currentUser) throw makeError(401, 'Not authorized');
    if (body.name) currentUser.name = body.name;
    if (body.email) currentUser.email = body.email.toLowerCase();
    if (body.password) currentUser.password = body.password;
    if (body.addresses) currentUser.addresses = body.addresses;
    writeStore(KEYS.users, users);
    return { status: 200, data: safeUserPayload(currentUser), config };
  }

  if (path.startsWith('/api/auth/wishlist/') && method === 'post') {
    if (!currentUser) throw makeError(401, 'Not authorized');
    const productId = path.split('/').pop();
    const list = currentUser.wishlist || [];
    const idx = list.indexOf(productId);
    if (idx > -1) list.splice(idx, 1);
    else list.push(productId);
    currentUser.wishlist = list;
    writeStore(KEYS.users, users);
    const populatedWishlist = list.map((id) => products.find((p) => p._id === id)).filter(Boolean);
    return { status: 200, data: { wishlist: populatedWishlist }, config };
  }

  // --- CATEGORIES ---
  if (path === '/api/categories' && method === 'get') {
    return { status: 200, data: [...categories].sort((a, b) => a.name.localeCompare(b.name)), config };
  }

  if (path === '/api/categories' && method === 'post') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const slug = (body.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const created = {
      _id: `cat-${Date.now()}`,
      name: body.name,
      slug,
      description: body.description || '',
      imageUrl: body.imageUrl || '',
    };
    categories.push(created);
    writeStore(KEYS.categories, categories);
    return { status: 201, data: created, config };
  }

  if (path.startsWith('/api/categories/') && method === 'delete') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const id = path.split('/').pop();
    writeStore(KEYS.categories, categories.filter((c) => c._id !== id));
    return { status: 200, data: { message: 'Category removed successfully' }, config };
  }

  // --- PRODUCTS ---
  if (path === '/api/products/featured' && method === 'get') {
    return { status: 200, data: products.filter((p) => p.isFeatured).slice(0, 8), config };
  }

  if (path === '/api/products' && method === 'get') {
    const keyword = (params.get('keyword') || '').toLowerCase();
    const category = params.get('category') || 'all';
    const sort = params.get('sort') || 'newest';
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');
    const page = Number(params.get('page')) || 1;
    const limit = Number(params.get('limit')) || 12;

    let filtered = [...products];
    if (keyword) {
      filtered = filtered.filter(
        (p) => p.title.toLowerCase().includes(keyword) || p.description.toLowerCase().includes(keyword)
      );
    }
    if (category && category !== 'all') {
      filtered = filtered.filter((p) => p.category?.slug === category || p.category?._id === category);
    }
    if (minPrice) filtered = filtered.filter((p) => p.price >= Number(minPrice));
    if (maxPrice) filtered = filtered.filter((p) => p.price <= Number(maxPrice));

    if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);

    const totalProducts = filtered.length;
    const pages = Math.max(1, Math.ceil(totalProducts / limit));
    const paged = filtered.slice((page - 1) * limit, page * limit);
    return { status: 200, data: { products: paged, page, pages, totalProducts }, config };
  }

  if (path === '/api/products' && method === 'post') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const cat = categories.find((c) => c._id === body.category) || categories[0];
    const created = {
      _id: `prod-${Date.now()}`,
      slug: `${(body.title || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      title: body.title,
      description: body.description,
      price: Number(body.price),
      compareAtPrice: Number(body.compareAtPrice) || 0,
      category: cat,
      images: body.images?.length ? body.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'],
      stock: Number(body.stock) || 0,
      variants: body.variants || [],
      rating: 4.8,
      numReviews: 1,
      isFeatured: Boolean(body.isFeatured),
    };
    products.unshift(created);
    writeStore(KEYS.products, products);
    return { status: 201, data: created, config };
  }

  if (path.startsWith('/api/products/') && method === 'get') {
    const id = path.split('/').pop();
    const found = products.find((p) => p._id === id || p.slug === id);
    if (!found) throw makeError(404, 'Product not found');
    return { status: 200, data: found, config };
  }

  if (path.startsWith('/api/products/') && method === 'put') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const id = path.split('/').pop();
    const idx = products.findIndex((p) => p._id === id);
    if (idx === -1) throw makeError(404, 'Product not found');
    const cat = categories.find((c) => c._id === body.category) || products[idx].category;
    products[idx] = { ...products[idx], ...body, category: cat };
    writeStore(KEYS.products, products);
    return { status: 200, data: products[idx], config };
  }

  if (path.startsWith('/api/products/') && method === 'delete') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const id = path.split('/').pop();
    writeStore(KEYS.products, products.filter((p) => p._id !== id));
    return { status: 200, data: { message: 'Product deleted successfully' }, config };
  }

  // --- ORDERS ---
  if (path === '/api/orders/stats/summary' && method === 'get') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);
    const lowStockProducts = products.filter((p) => p.stock <= 5).length;
    const pendingOrders = orders.filter((o) => ['Placed', 'Confirmed', 'Processing'].includes(o.orderStatus)).length;
    return {
      status: 200,
      data: {
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: products.length,
        totalCustomers: users.filter((u) => u.role === 'customer').length,
        lowStockProducts,
        pendingOrders,
        recentOrders: orders.slice(0, 5),
      },
      config,
    };
  }

  if (path === '/api/orders/my-orders' && method === 'get') {
    if (!currentUser) throw makeError(401, 'Not authorized');
    const mine = orders.filter((o) => (o.customer?._id || o.customer) === currentUser._id);
    return { status: 200, data: mine, config };
  }

  if (path === '/api/orders' && method === 'get') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    return { status: 200, data: orders, config };
  }

  if (path === '/api/orders' && method === 'post') {
    if (!currentUser) throw makeError(401, 'Not authorized');
    for (const item of body.orderItems || []) {
      const prod = products.find((p) => p._id === item.product);
      if (prod && prod.stock < item.quantity) {
        throw makeError(400, `Insufficient stock for "${prod.title}". Only ${prod.stock} available.`);
      }
    }
    for (const item of body.orderItems || []) {
      const prod = products.find((p) => p._id === item.product);
      if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
    }
    writeStore(KEYS.products, products);

    const newOrder = {
      _id: `ord-${Date.now()}`,
      customer: { _id: currentUser._id, name: currentUser.name, email: currentUser.email },
      orderItems: body.orderItems || [],
      shippingAddress: body.shippingAddress,
      paymentMethod: body.paymentMethod || 'Mock Credit Card',
      paymentResult: body.paymentResult || { id: `DEMO_TXN_${Date.now()}`, status: 'Completed' },
      itemsPrice: Number(body.itemsPrice),
      taxPrice: Number(body.taxPrice) || 0,
      shippingPrice: Number(body.shippingPrice) || 0,
      totalPrice: Number(body.totalPrice),
      isPaid: true,
      paidAt: new Date().toISOString(),
      orderStatus: 'Placed',
      createdAt: new Date().toISOString(),
    };
    orders.unshift(newOrder);
    writeStore(KEYS.orders, orders);
    return { status: 201, data: newOrder, config };
  }

  if (path.match(/^\/api\/orders\/[^/]+\/status$/) && method === 'patch') {
    if (currentUser?.role !== 'admin') throw makeError(403, 'Admin privileges required');
    const id = path.split('/')[3];
    const order = orders.find((o) => o._id === id);
    if (!order) throw makeError(404, 'Order not found');
    order.orderStatus = body.status;
    if (body.status === 'Delivered') order.deliveredAt = new Date().toISOString();
    writeStore(KEYS.orders, orders);
    return { status: 200, data: order, config };
  }

  if (path.startsWith('/api/orders/') && method === 'get') {
    if (!currentUser) throw makeError(401, 'Not authorized');
    const id = path.split('/').pop();
    const order = orders.find((o) => o._id === id);
    if (!order) throw makeError(404, 'Order not found');
    return { status: 200, data: order, config };
  }

  throw makeError(404, `Demo route not found: ${path}`);
}
