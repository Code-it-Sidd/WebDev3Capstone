const express = require('express');
const router = express.Router();
const {
  addOrderItems,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

// /api/orders
// POST -> Customer places a new order (must be logged in)
// GET  -> Admin views all orders from every customer
router.route('/')
  .post(protect, addOrderItems)
  .get(protect, admin, getAllOrders);

// GET /api/orders/my-orders -> Logged-in customer views their own orders
router.get('/my-orders', protect, getMyOrders);

// GET /api/orders/stats/summary -> Admin views revenue, order count, and low-stock stats
router.get('/stats/summary', protect, admin, getOrderStats);

// GET /api/orders/:id -> View details of one order (only the owner or an admin)
router.route('/:id')
  .get(protect, getOrderById);

// PATCH /api/orders/:id/status -> Admin updates order status (Placed -> Shipped -> Delivered)
router.patch('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
