const authModel = require('../models/authModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { resolveCustomerRole } = require('../config/roles');
const { JWT_SECRET } = require('../middleware/auth');

const register = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await authModel.findCustomerByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await authModel.createCustomer({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      address,
    });

    return res.status(201).json({
      message: 'Registration successful',
      customer_id: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const customer = await authModel.findCustomerByEmail(normalizedEmail);
    if (!customer) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    let isPasswordValid = await bcrypt.compare(password, customer.password);

    // Backward compatibility for legacy plaintext passwords already stored in DB.
    if (!isPasswordValid && customer.password === password) {
      isPasswordValid = true;
      const hashedPassword = await bcrypt.hash(password, 10);
      await authModel.updateCustomerPassword(customer.customer_id, hashedPassword);
    }

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const role = resolveCustomerRole(customer);
    const token = jwt.sign(
      {
        customer_id: customer.customer_id,
        email: customer.email,
        role,
      },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.json({
      message: 'Login successful',
      token,
      customer: {
        customer_id: customer.customer_id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

module.exports = {
  register,
  login,
};
