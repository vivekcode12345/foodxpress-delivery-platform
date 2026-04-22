const express = require('express');
const orderController = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

router.post('/', requireAuth, orderController.placeOrder);
router.get('/history/me', requireAuth, orderController.getMyOrderHistory);
router.get('/admin/all', requireAdmin, orderController.getAllOrdersForAdmin);
router.patch('/:orderId/status', requireAdmin, orderController.updateOrderStatus);

module.exports = router;
