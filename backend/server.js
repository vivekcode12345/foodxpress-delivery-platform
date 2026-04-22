const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const ensureOrderStatusEnum = async () => {
  const sql = `
    ALTER TABLE Orders
    MODIFY COLUMN status ENUM('Placed', 'Approved', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled')
    NOT NULL DEFAULT 'Placed'
  `;

  await pool.query(sql);
};

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, './uploads')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/upload', uploadRoutes);

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ message: 'Server and database are connected' });
  } catch (error) {
    console.error('Health check database error:', error);
    res.status(500).json({ message: 'Database connection failed', error: error.message });
  }
});

const startServer = async () => {
  try {
    await ensureOrderStatusEnum();
  } catch (error) {
    console.error('Schema migration warning:', error.message);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
