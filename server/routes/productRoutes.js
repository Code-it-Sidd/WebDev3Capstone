const express = require('express');
const router = express.Router();
const {
  getProducts,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

// /api/products
// GET  -> Public: search, filter, sort, and paginate products
// POST -> Admin only: create a new product
router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

// GET /api/products/featured -> Public: get featured products for the Home page
router.get('/featured', getFeaturedProducts);

// /api/products/:id
// GET    -> Public: view one product by its ID or slug
// PUT    -> Admin only: edit an existing product
// DELETE -> Admin only: remove a product
router.route('/:id')
  .get(getProductById)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;
