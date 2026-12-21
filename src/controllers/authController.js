// src/controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

exports.registerUser = async (req, res) => {
  try {
    
    const { name, email, password, role, adminSecret } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: 'Please provide name, email, and password' });
    }

    const userExists = await User.findByEmail(email);
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    
    let finalRole = 'user'; // Default to 'user'

    if (role === 'admin') {
      
      const SYSTEM_SECRET = process.env.ADMIN_SECRET;

      if (SYSTEM_SECRET && adminSecret === SYSTEM_SECRET) {
        finalRole = 'admin'; // Approved!
      } else {
        return res
          .status(403)
          .json({ message: '❌ Security Alert: Invalid Admin Secret!' });
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      role: finalRole,
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role, // Show them their actual role
        token: generateToken(user.id),
      });
    }
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'User already exists' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Please provide email and password' });
    }

    const user = await User.findByEmail(email);

    if (user && (await User.matchPassword(password, user.password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'User already exists' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
