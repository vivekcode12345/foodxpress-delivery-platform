const express = require('express');
const paymentController = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, paymentController.makePayment);
router.get('/:orderId', requireAuth, paymentController.getPayment);

module.exports = router;
