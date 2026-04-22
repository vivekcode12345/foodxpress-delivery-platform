const express = require('express');
const uploadMiddleware = require('../middleware/uploadMiddleware');
const uploadController = require('../controllers/uploadController');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

router.post(
  '/image',
  requireAuth,
  requireAdmin,
  (req, res, next) => {
    uploadMiddleware.single('image')(req, res, (error) => {
      if (error) {
        return res.status(400).json({ message: error.message });
      }

      return next();
    });
  },
  uploadController.uploadImage
);

router.delete(
  '/image/:filename',
  requireAuth,
  requireAdmin,
  uploadController.deleteImage
);

module.exports = router;
