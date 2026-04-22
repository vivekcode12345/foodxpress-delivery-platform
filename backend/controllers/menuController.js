const menuModel = require('../models/menuModel');

const getMenuItems = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    if (!restaurantId) {
      return res.status(400).json({ message: 'Restaurant ID is required' });
    }

    const items = await menuModel.getMenuByRestaurant(restaurantId);
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch menu items', error: error.message });
  }
};

const createMenuItem = async (req, res) => {
  try {
    const { restaurant_id, item_name, price } = req.body;

    if (!restaurant_id || !item_name || price === undefined) {
      return res.status(400).json({ message: 'restaurant_id, item_name and price are required' });
    }

    const result = await menuModel.addMenuItem({ restaurant_id, item_name, price });
    return res.status(201).json({
      message: 'Menu item added successfully',
      item_id: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add menu item', error: error.message });
  }
};

const updateMenuItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { item_name, price } = req.body;

    if (!itemId) {
      return res.status(400).json({ message: 'Item ID is required' });
    }

    if (!item_name || price === undefined) {
      return res.status(400).json({ message: 'item_name and price are required' });
    }

    const result = await menuModel.updateMenuItem(itemId, { item_name, price });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    return res.json({ message: 'Menu item updated successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update menu item', error: error.message });
  }
};

const deleteMenuItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!itemId) {
      return res.status(400).json({ message: 'Item ID is required' });
    }

    const result = await menuModel.deleteMenuItem(itemId);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    return res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete menu item', error: error.message });
  }
};

module.exports = {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
