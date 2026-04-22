const jwt = require('jsonwebtoken');
const authModel = require('../models/authModel');
const { resolveCustomerRole } = require('../config/roles');

const JWT_SECRET = process.env.JWT_SECRET || 'foodxpress-dev-secret';

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = String(req.header('authorization') || '').trim();
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication token is required' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ message: 'Authentication token is required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const customer = await authModel.findCustomerById(decoded.customer_id);

    if (!customer) {
      return res.status(401).json({ message: 'Invalid authentication token' });
    }

    req.currentUser = {
      customer_id: customer.customer_id,
      email: customer.email,
      name: customer.name,
      role: resolveCustomerRole(customer),
    };

    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
};

module.exports = {
  requireAuth,
  JWT_SECRET,
};