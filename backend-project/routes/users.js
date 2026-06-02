const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /login
router.post('/login', async (req, res, next) => {
  const { username, password } = req.body;
  try {
    const user = await User.findByUsername(req.db, username);
    if (user && user.password === password) {
      res.json({ success: true, user: { username: user.username } });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (err) {
    next(err);
  }
});

// POST /register
router.post('/register', async (req, res, next) => {
  const { username, password } = req.body;
  try {
    const existingUser = await User.findByUsername(req.db, username);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }
    await User.create(req.db, { username, password });
    res.status(201).json({ success: true, user: { username } });
  } catch (err) {
    next(err);
  }
});

// POST /logout
router.post('/logout', (req, res) => {
  // If you are using express-session:
  if (req.session) {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Could not log out' });
      }
      res.clearCookie('connect.sid'); // Clears the session cookie ID
      return res.json({ success: true, message: 'Logged out successfully' });
    });
  } else {
    // If you are using token-based authentication (JWT), logging out is handled 
    // by the client deleting the token, but we return a success status here.
    res.json({ success: true, message: 'Logged out successfully' });
  }
});

module.exports = router;