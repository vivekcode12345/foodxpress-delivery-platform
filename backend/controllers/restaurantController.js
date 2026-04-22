const restaurantModel = require('../models/restaurantModel');

const getRestaurants = async (req, res) => {
  try {
    const restaurants = await restaurantModel.getAllRestaurants();
    return res.json(restaurants);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch restaurants', error: error.message });
  }
};

const createRestaurant = async (req, res) => {
  try {
    const { name, location, phone } = req.body;

    if (!name || !location) {
      return res.status(400).json({ message: 'Name and location are required' });
    }

    const result = await restaurantModel.addRestaurant({ name, location, phone });
    return res.status(201).json({
      message: 'Restaurant added successfully',
      restaurant_id: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add restaurant', error: error.message });
  }
};

const updateRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { name, location, phone } = req.body;

    if (!restaurantId) {
      return res.status(400).json({ message: 'Restaurant ID is required' });
    }

    if (!name || !location) {
      return res.status(400).json({ message: 'Name and location are required' });
    }

    const result = await restaurantModel.updateRestaurant(restaurantId, { name, location, phone });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    return res.json({ message: 'Restaurant updated successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update restaurant', error: error.message });
  }
};

const deleteRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    if (!restaurantId) {
      return res.status(400).json({ message: 'Restaurant ID is required' });
    }

    const result = await restaurantModel.deleteRestaurant(restaurantId);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    return res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete restaurant', error: error.message });
  }
};

module.exports = {
  getRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
