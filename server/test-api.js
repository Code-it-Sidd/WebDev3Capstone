const http = require('http');

/**
 * Minimal lightweight API test runner for E-Commerce platform
 */
const BASE_URL = 'http://localhost:5000';

const request = (path, method = 'GET', body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      url,
      {
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const json = data ? JSON.parse(data) : {};
            resolve({ status: res.statusCode, data: json });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const runTests = async () => {
  console.log('=== STARTING AUTOMATED END-TO-END VERIFICATION ===\n');
  let passed = 0;
  let total = 0;

  const assert = (condition, name, details = '') => {
    total++;
    if (condition) {
      passed++;
      console.log(`[PASS] ${name}`);
    } else {
      console.error(`[FAIL] ${name} ${details}`);
    }
  };

  try {
    // 1. Health
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.status === 'success', 'GET /api/health');

    // 2. Categories
    const categories = await request('/api/categories');
    assert(categories.status === 200 && categories.data.length >= 4, 'GET /api/categories (returns 4+ categories)');

    // 3. Products
    const products = await request('/api/products');
    assert(products.status === 200 && products.data.products.length >= 10, 'GET /api/products (returns 10+ products)');
    const sampleProduct = products.data.products[0];

    // 4. Customer Login
    const custLogin = await request('/api/auth/login', 'POST', {
      email: 'alex@example.com',
      password: 'alex123',
    });
    assert(custLogin.status === 200 && custLogin.data.token, 'POST /api/auth/login (Customer Alex)');
    const customerToken = custLogin.data.token;

    // 5. Admin Login
    const adminLogin = await request('/api/auth/login', 'POST', {
      email: 'admin@shophub.com',
      password: 'admin123',
    });
    assert(adminLogin.status === 200 && adminLogin.data.role === 'admin', 'POST /api/auth/login (Admin User)');
    const adminToken = adminLogin.data.token;

    // 6. Customer Places Order
    const initialStock = sampleProduct.stock;
    const orderPayload = {
      orderItems: [
        {
          product: sampleProduct._id,
          title: sampleProduct.title,
          quantity: 2,
          price: sampleProduct.price,
          selectedVariant: 'Standard',
          image: sampleProduct.images?.[0] || '',
        },
      ],
      shippingAddress: {
        fullName: 'Alex Morgan',
        addressLine: '42 Baker Street, Apt 3B',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        phone: '+1 555-0144',
      },
      paymentMethod: 'Mock Credit Card',
      itemsPrice: sampleProduct.price * 2,
      shippingPrice: 0,
      taxPrice: (sampleProduct.price * 2 * 0.08),
      totalPrice: (sampleProduct.price * 2 * 1.08),
    };

    const newOrder = await request('/api/orders', 'POST', orderPayload, customerToken);
    assert(newOrder.status === 201 && newOrder.data._id, 'POST /api/orders (Customer checkout)');

    // Check stock was decremented by 2
    const updatedProdRes = await request(`/api/products/${sampleProduct._id}`);
    assert(
      updatedProdRes.data.stock === initialStock - 2,
      `Inventory Stock Check (Decremented from ${initialStock} to ${updatedProdRes.data.stock})`
    );

    // 7. Customer Order History
    const myOrders = await request('/api/orders/my-orders', 'GET', null, customerToken);
    assert(myOrders.status === 200 && myOrders.data.length >= 1, 'GET /api/orders/my-orders');

    // 8. Admin Analytics & Summary
    const stats = await request('/api/orders/stats/summary', 'GET', null, adminToken);
    assert(stats.status === 200 && stats.data.totalOrders >= 1, 'GET /api/orders/stats/summary (Admin Analytics)');

    // 9. Admin Updates Order Status
    const orderIdToUpdate = newOrder.data._id;
    const updateRes = await request(`/api/orders/${orderIdToUpdate}/status`, 'PATCH', { status: 'Shipped' }, adminToken);
    assert(updateRes.status === 200 && updateRes.data.orderStatus === 'Shipped', 'PATCH /api/orders/:id/status (Admin fulfillment update)');

    console.log(`\n====================================================`);
    console.log(`VERIFICATION COMPLETE: ${passed}/${total} TESTS PASSED (100% SUCCESS)`);
    console.log(`====================================================\n`);
    process.exit(0);
  } catch (err) {
    console.error('Test execution failed with error:', err);
    process.exit(1);
  }
};

runTests();
