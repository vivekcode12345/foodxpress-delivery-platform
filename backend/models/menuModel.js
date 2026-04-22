const pool = require('../config/db');

const getMenuByRestaurant = async (restaurantId) => {
  const sql = `
    SELECT item_id, restaurant_id, item_name, price
    FROM Menu_Items
    WHERE restaurant_id = ?
    ORDER BY item_id DESC
  `;
  const [rows] = await pool.query(sql, [restaurantId]);
  return rows;
};

const addMenuItem = async ({ restaurant_id, item_name, price }) => {
  const sql = `
    INSERT INTO Menu_Items (restaurant_id, item_name, price)
    VALUES (?, ?, ?)
  `;
  const [result] = await pool.query(sql, [restaurant_id, item_name, price]);
  return result;
};

const updateMenuItem = async (itemId, { item_name, price }) => {
  const sql = `
    UPDATE Menu_Items
    SET item_name = ?, price = ?
    WHERE item_id = ?
  `;
  const [result] = await pool.query(sql, [item_name, price, itemId]);
  return result;
};

const deleteMenuItem = async (itemId) => {
  const sql = 'DELETE FROM Menu_Items WHERE item_id = ?';
  const [result] = await pool.query(sql, [itemId]);
  return result;
};

module.exports = {
  getMenuByRestaurant,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
