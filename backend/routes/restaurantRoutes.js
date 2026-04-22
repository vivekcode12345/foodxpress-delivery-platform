const express = require('express');
const restaurantController = require('../controllers/restaurantController');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', restaurantController.getRestaurants);
router.post('/', requireAdmin, restaurantController.createRestaurant);
router.patch('/:restaurantId', requireAdmin, restaurantController.updateRestaurant);
router.delete('/:restaurantId', requireAdmin, restaurantController.deleteRestaurant);

module.exports = router;
