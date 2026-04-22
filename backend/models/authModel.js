const pool = require('../config/db');

const createCustomer = async ({ name, email, password, phone, address }) => {
  const sql = `
    INSERT INTO Customers (name, email, password, phone, address)
    VALUES (?, ?, ?, ?, ?)
  `;
  const [result] = await pool.query(sql, [name, email, password, phone, address]);
  return result;
};

const findCustomerByEmail = async (email) => {
  const sql = 'SELECT * FROM Customers WHERE email = ?';
  const [rows] = await pool.query(sql, [email]);
  return rows[0];
};

const findCustomerById = async (customerId) => {
  const sql = 'SELECT * FROM Customers WHERE customer_id = ?';
  const [rows] = await pool.query(sql, [customerId]);
  return rows[0];
};

const updateCustomerPassword = async (customerId, hashedPassword) => {
  const sql = 'UPDATE Customers SET password = ? WHERE customer_id = ?';
  const [result] = await pool.query(sql, [hashedPassword, customerId]);
  return result;
};

module.exports = {
  createCustomer,
  findCustomerByEmail,
  findCustomerById,
  updateCustomerPassword,
};
