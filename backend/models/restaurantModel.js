const pool = require('../config/db');

const getAllRestaurants = async () => {
  const [rows] = await pool.query('SELECT * FROM Restaurants ORDER BY restaurant_id DESC');
  return rows;
};

const addRestaurant = async ({ name, location, phone }) => {
  const sql = `
    INSERT INTO Restaurants (name, location, phone)
    VALUES (?, ?, ?)
  `;
  const [result] = await pool.query(sql, [name, location, phone]);
  return result;
};

const updateRestaurant = async (restaurantId, { name, location, phone }) => {
  const sql = `
    UPDATE Restaurants
    SET name = ?, location = ?, phone = ?
    WHERE restaurant_id = ?
  `;
  const [result] = await pool.query(sql, [name, location, phone, restaurantId]);
  return result;
};

const deleteRestaurant = async (restaurantId) => {
  const sql = 'DELETE FROM Restaurants WHERE restaurant_id = ?';
  const [result] = await pool.query(sql, [restaurantId]);
  return result;
};

module.exports = {
  getAllRestaurants,
  addRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
