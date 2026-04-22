const orderModel = require('../models/orderModel');

const placeOrder = async (req, res) => {
  try {
    const { restaurant_id, items, status } = req.body;
    const customer_id = req.currentUser.customer_id;

    if (!restaurant_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'restaurant_id and items are required' });
    }

    const order = await orderModel.createOrder({
      customer_id,
      restaurant_id,
      items,
      status,
    });

    return res.status(201).json({
      message: 'Order placed successfully',
      order_id: order.orderId,
      total_amount: order.totalAmount,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
};

const getMyOrderHistory = async (req, res) => {
  try {
    const orders = await orderModel.getOrdersByCustomer(req.currentUser.customer_id);
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch order history', error: error.message });
  }
};

const getAllOrdersForAdmin = async (req, res) => {
  try {
    const orders = await orderModel.getAllOrdersWithDetails();
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch admin orders', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const rawStatus = String(req.body.status || '').trim();
    const statusKey = rawStatus.toLowerCase().replace(/[_-]+/g, ' ');
    const statusMap = {
      approved: 'Approved',
      preparing: 'Preparing',
      'out for delivery': 'Out for Delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    const normalizedStatus = statusMap[statusKey] || '';
    const allowedStatuses = new Set(Object.values(statusMap));

    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    if (!allowedStatuses.has(normalizedStatus)) {
      return res.status(400).json({ message: 'Invalid status. Allowed: Approved, Preparing, Out for Delivery, Delivered, Cancelled' });
    }

    const existingOrder = await orderModel.getOrderById(orderId);
    if (!existingOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await orderModel.updateOrderStatus(orderId, normalizedStatus);
    return res.json({ message: `Order updated to ${normalizedStatus}` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update order status', error: error.message });
  }
};

module.exports = {
  placeOrder,
  getMyOrderHistory,
  getAllOrdersForAdmin,
  updateOrderStatus,
};
