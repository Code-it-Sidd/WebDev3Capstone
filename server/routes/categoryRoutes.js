const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, admin } = require('../middleware/authMiddleware');

// /api/categories
// GET  -> Public: list all product categories
// POST -> Admin only: add a new category
router.route('/')
  .get(getCategories)
  .post(protect, admin, createCategory);

// DELETE /api/categories/:id -> Admin only: delete a category
router.route('/:id')
  .delete(protect, admin, deleteCategory);

module.exports = router;
