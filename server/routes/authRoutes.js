const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  toggleWishlist,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes: create an account or sign in
router.post('/register', registerUser);
router.post('/login', loginUser);

// Private routes (requires valid JWT token via "protect"): view or update profile
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

// Private route: add or remove a product from the user's wishlist
router.post('/wishlist/:productId', protect, toggleWishlist);

module.exports = router;
