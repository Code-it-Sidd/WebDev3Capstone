const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Fetch products with filtering, search, sorting & pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;

    // Filter by keyword in title or description
    const keyword = req.query.keyword
      ? {
          $or: [
            { title: { $regex: req.query.keyword, $options: 'i' } },
            { description: { $regex: req.query.keyword, $options: 'i' } },
          ],
        }
      : {};

    // Filter by category slug or ObjectId
    let categoryFilter = {};
    if (req.query.category && req.query.category !== 'all') {
      const foundCategory = await Category.findOne({
        $or: [{ slug: req.query.category }, { _id: req.query.category.match(/^[0-9a-fA-F]{24}$/) ? req.query.category : null }],
      });
      if (foundCategory) {
        categoryFilter = { category: foundCategory._id };
      }
    }

    // Filter by price range
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Infinity;
    const priceFilter = { price: { $gte: minPrice, $lte: maxPrice === Infinity ? 9999999 : maxPrice } };

    // Combine filters
    const query = {
      ...keyword,
      ...categoryFilter,
      ...priceFilter,
    };

    // Sorting
    let sortOption = { createdAt: -1 }; // default newest
    if (req.query.sort === 'price-asc') {
      sortOption = { price: 1 };
    } else if (req.query.sort === 'price-desc') {
      sortOption = { price: -1 };
    } else if (req.query.sort === 'rating') {
      sortOption = { rating: -1 };
    }

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOption)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      totalProducts: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch top featured products for landing page
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res) => {
  try {
    const featured = await Product.find({ isFeatured: true })
      .populate('category', 'name slug')
      .limit(8);
    res.json(featured);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single product by ID or slug
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const isObjectId = req.params.id.match(/^[0-9a-fA-F]{24}$/);
    const product = isObjectId
      ? await Product.findById(req.params.id).populate('category', 'name slug')
      : await Product.findOne({ slug: req.params.id }).populate('category', 'name slug');

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      compareAtPrice,
      category,
      images,
      stock,
      variants,
      isFeatured,
      status,
    } = req.body;

    if (!title || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Title, description, price, and category are required' });
    }

    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = new Product({
      title,
      slug: uniqueSlug,
      description,
      price: Number(price),
      compareAtPrice: Number(compareAtPrice) || 0,
      category,
      images: Array.isArray(images) && images.length > 0 ? images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'],
      stock: Number(stock) || 0,
      variants: variants || [],
      isFeatured: Boolean(isFeatured),
      status: status || 'active',
    });

    const createdProduct = await product.save();
    const populated = await Product.findById(createdProduct._id).populate('category', 'name slug');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.title = req.body.title ?? product.title;
      product.description = req.body.description ?? product.description;
      product.price = req.body.price !== undefined ? Number(req.body.price) : product.price;
      product.compareAtPrice = req.body.compareAtPrice !== undefined ? Number(req.body.compareAtPrice) : product.compareAtPrice;
      product.category = req.body.category ?? product.category;
      product.images = req.body.images ?? product.images;
      product.stock = req.body.stock !== undefined ? Number(req.body.stock) : product.stock;
      product.variants = req.body.variants ?? product.variants;
      product.isFeatured = req.body.isFeatured !== undefined ? Boolean(req.body.isFeatured) : product.isFeatured;
      product.status = req.body.status ?? product.status;

      const updatedProduct = await product.save();
      const populated = await Product.findById(updatedProduct._id).populate('category', 'name slug');
      res.json(populated);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.findByIdAndDelete(req.params.id);
      res.json({ message: 'Product deleted successfully' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
