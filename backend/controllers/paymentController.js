const paymentModel = require('../models/paymentModel');
const orderModel = require('../models/orderModel');

const makePayment = async (req, res) => {
  try {
    const { order_id, payment_method, payment_status } = req.body;

    if (!order_id || !payment_method) {
      return res.status(400).json({ message: 'order_id and payment_method are required' });
    }

    const order = await orderModel.getOrderById(order_id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isAdmin = req.currentUser.role === 'admin';
    if (!isAdmin && Number(order.customer_id) !== Number(req.currentUser.customer_id)) {
      return res.status(403).json({ message: 'You are not allowed to pay for this order' });
    }

    const result = await paymentModel.createPayment({
      order_id,
      payment_method,
      payment_status,
    });

    return res.status(201).json({
      message: 'Payment recorded successfully',
      payment_id: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to record payment', error: error.message });
  }
};

const getPayment = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    const order = await orderModel.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isAdmin = req.currentUser.role === 'admin';
    if (!isAdmin && Number(order.customer_id) !== Number(req.currentUser.customer_id)) {
      return res.status(403).json({ message: 'You are not allowed to view this payment' });
    }

    const payment = await paymentModel.getPaymentByOrder(orderId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    return res.json(payment);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch payment details', error: error.message });
  }
};

module.exports = {
  makePayment,
  getPayment,
};
