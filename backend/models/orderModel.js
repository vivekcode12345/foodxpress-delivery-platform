const pool = require('../config/db');

const createOrder = async ({ customer_id, restaurant_id, items, status = 'Placed' }) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const totalAmount = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0);

    const orderSql = `
      INSERT INTO Orders (customer_id, restaurant_id, total_amount, status)
      VALUES (?, ?, ?, ?)
    `;

    const [orderResult] = await connection.query(orderSql, [
      customer_id,
      restaurant_id,
      totalAmount,
      status,
    ]);

    const orderId = orderResult.insertId;

    const itemSql = `
      INSERT INTO Order_Items (order_id, item_id, quantity, subtotal)
      VALUES (?, ?, ?, ?)
    `;

    for (const item of items) {
      await connection.query(itemSql, [orderId, item.item_id, item.quantity, item.subtotal]);
    }

    await connection.commit();
    return { orderId, totalAmount };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const getOrdersByCustomer = async (customerId) => {
  const sql = `
    SELECT
      o.order_id,
      o.customer_id,
      o.restaurant_id,
      r.name AS restaurant_name,
      o.order_date,
      o.total_amount,
      o.status
    FROM Orders o
    INNER JOIN Restaurants r ON r.restaurant_id = o.restaurant_id
    WHERE o.customer_id = ?
    ORDER BY o.order_date DESC
  `;

  const [rows] = await pool.query(sql, [customerId]);
  const orderIds = rows.map((row) => row.order_id);

  if (!orderIds.length) {
    return [];
  }

  const placeholders = orderIds.map(() => '?').join(', ');
  const itemsSql = `
    SELECT
      oi.order_id,
      oi.item_id,
      mi.item_name,
      oi.quantity,
      oi.subtotal
    FROM Order_Items oi
    INNER JOIN Menu_Items mi ON mi.item_id = oi.item_id
    WHERE oi.order_id IN (${placeholders})
    ORDER BY oi.order_item_id ASC
  `;

  const [itemRows] = await pool.query(itemsSql, orderIds);
  const itemsByOrder = itemRows.reduce((acc, item) => {
    const key = item.order_id;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push({
      item_id: item.item_id,
      item_name: item.item_name,
      quantity: item.quantity,
      subtotal: Number(item.subtotal),
    });
    return acc;
  }, {});

  return rows.map((order) => ({
    ...order,
    total_amount: Number(order.total_amount),
    items: itemsByOrder[order.order_id] || [],
  }));
};

const getOrderById = async (orderId) => {
  const sql = 'SELECT * FROM Orders WHERE order_id = ?';
  const [rows] = await pool.query(sql, [orderId]);
  return rows[0];
};

const getAllOrdersWithDetails = async () => {
  const sql = `
    SELECT
      o.order_id,
      o.customer_id,
      c.name AS customer_name,
      c.email AS customer_email,
      c.phone AS customer_phone,
      c.address AS customer_address,
      o.restaurant_id,
      r.name AS restaurant_name,
      o.order_date,
      o.total_amount,
      o.status,
      p.payment_method,
      p.payment_status,
      p.payment_date
    FROM Orders o
    INNER JOIN Customers c ON c.customer_id = o.customer_id
    INNER JOIN Restaurants r ON r.restaurant_id = o.restaurant_id
    LEFT JOIN Payments p ON p.order_id = o.order_id
    ORDER BY o.order_date DESC
  `;

  const [rows] = await pool.query(sql);
  const orderIds = rows.map((row) => row.order_id);

  if (!orderIds.length) {
    return [];
  }

  const placeholders = orderIds.map(() => '?').join(', ');
  const itemsSql = `
    SELECT
      oi.order_id,
      oi.item_id,
      mi.item_name,
      oi.quantity,
      oi.subtotal
    FROM Order_Items oi
    INNER JOIN Menu_Items mi ON mi.item_id = oi.item_id
    WHERE oi.order_id IN (${placeholders})
    ORDER BY oi.order_item_id ASC
  `;

  const [itemRows] = await pool.query(itemsSql, orderIds);
  const itemsByOrder = itemRows.reduce((acc, item) => {
    const key = item.order_id;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push({
      item_id: item.item_id,
      item_name: item.item_name,
      quantity: item.quantity,
      subtotal: Number(item.subtotal),
    });
    return acc;
  }, {});

  return rows.map((order) => ({
    ...order,
    total_amount: Number(order.total_amount),
    items: itemsByOrder[order.order_id] || [],
  }));
};

const updateOrderStatus = async (orderId, status) => {
  const sql = 'UPDATE Orders SET status = ? WHERE order_id = ?';
  const [result] = await pool.query(sql, [status, orderId]);
  return result;
};

module.exports = {
  createOrder,
  getOrdersByCustomer,
  getOrderById,
  getAllOrdersWithDetails,
  updateOrderStatus,
};
