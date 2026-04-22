const { requireAuth } = require('./auth');

const ensureAdmin = (req, res, next) => {
  if (!req.currentUser || req.currentUser.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  return next();
};

const requireAdmin = [requireAuth, ensureAdmin];

module.exports = {
  requireAdmin,
};