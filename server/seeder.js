const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');

const { seedCategories, seedProducts } = require('./data/seedData');

dotenv.config();

const importData = async () => {
  try {
    await connectDB();

    console.log('[Seeder] Clearing old records...');
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    console.log('[Seeder] Creating default users...');
    const adminUser = await User.create({
      name: 'Store Administrator',
      email: 'admin@shophub.com',
      password: 'admin123',
      role: 'admin',
      addresses: [
        {
          fullName: 'ShopHub HQ',
          street: '100 Silicon Way, Tech Park',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94107',
          phone: '+1 555-0199',
          isDefault: true,
        },
      ],
    });

    const customerUser = await User.create({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'alex123',
      role: 'customer',
      addresses: [
        {
          fullName: 'Alex Morgan',
          street: '42 Baker Street, Apt 3B',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
          phone: '+1 555-0144',
          isDefault: true,
        },
      ],
    });

    console.log('[Seeder] Creating categories...');
    const createdCategories = await Category.insertMany(seedCategories);
    const categoryMap = {};
    createdCategories.forEach((cat) => {
      categoryMap[cat.slug] = cat._id;
    });

    console.log('[Seeder] Creating products...');
    const formattedProducts = seedProducts.map((p) => {
      const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      return {
        title: p.title,
        slug,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        category: categoryMap[p.categorySlug] || createdCategories[0]._id,
        stock: p.stock,
        rating: p.rating,
        numReviews: p.numReviews,
        isFeatured: p.isFeatured,
        images: p.images,
        variants: p.variants,
        status: 'active',
      };
    });

    const createdProducts = await Product.insertMany(formattedProducts);

    console.log('[Seeder] Creating sample customer order...');
    await Order.create({
      customer: customerUser._id,
      orderItems: [
        {
          product: createdProducts[0]._id,
          title: createdProducts[0].title,
          quantity: 1,
          price: createdProducts[0].price,
          selectedVariant: 'Matte Black',
          image: createdProducts[0].images[0],
        },
        {
          product: createdProducts[1]._id,
          title: createdProducts[1].title,
          quantity: 1,
          price: createdProducts[1].price,
          selectedVariant: 'Tan Leather',
          image: createdProducts[1].images[0],
        },
      ],
      shippingAddress: {
        fullName: customerUser.addresses[0].fullName,
        addressLine: customerUser.addresses[0].street,
        city: customerUser.addresses[0].city,
        state: customerUser.addresses[0].state,
        postalCode: customerUser.addresses[0].postalCode,
        phone: customerUser.addresses[0].phone,
      },
      paymentMethod: 'Mock Credit Card',
      paymentResult: {
        id: `TXN_${Date.now()}`,
        status: 'Success',
        updateTime: new Date().toISOString(),
      },
      itemsPrice: 439.49,
      taxPrice: 35.16,
      shippingPrice: 0.0,
      totalPrice: 474.65,
      isPaid: true,
      paidAt: new Date(Date.now() - 86400000 * 2),
      orderStatus: 'Processing',
    });

    console.log('----------------------------------------------------');
    console.log('>> [SUCCESS] Database successfully seeded! <<');
    console.log('Admin Account:    admin@shophub.com  / admin123');
    console.log('Customer Account: alex@example.com   / alex123');
    console.log(`Categories Created: ${createdCategories.length}`);
    console.log(`Products Created:   ${createdProducts.length}`);
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error(`[Seeder Error] ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    console.log('[Seeder] All database collections cleared successfully.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seeder Error] ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
