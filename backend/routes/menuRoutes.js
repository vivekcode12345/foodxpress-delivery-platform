const express = require('express');
const menuController = require('../controllers/menuController');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/:restaurantId', menuController.getMenuItems);
router.post('/', requireAdmin, menuController.createMenuItem);
router.patch('/:itemId', requireAdmin, menuController.updateMenuItem);
router.delete('/:itemId', requireAdmin, menuController.deleteMenuItem);

module.exports = router;
