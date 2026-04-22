const pool = require('../config/db');

const createPayment = async ({ order_id, payment_method, payment_status = 'Completed' }) => {
  const sql = `
    INSERT INTO Payments (order_id, payment_method, payment_status)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE
      payment_method = VALUES(payment_method),
      payment_status = VALUES(payment_status),
      payment_date = CURRENT_TIMESTAMP
  `;
  const [result] = await pool.query(sql, [order_id, payment_method, payment_status]);
  return result;
};

const getPaymentByOrder = async (orderId) => {
  const sql = 'SELECT * FROM Payments WHERE order_id = ?';
  const [rows] = await pool.query(sql, [orderId]);
  return rows[0];
};

module.exports = {
  createPayment,
  getPaymentByOrder,
};
