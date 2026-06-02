const express = require('express');
const router = express.Router();
const Client = require('../models/Client');

// GET all clients
router.get('/', async (req, res, next) => {
  try {
    // req.db is the connection pool passed from your server entry point
    const clients = await Client.findAll(req.db);
    res.json(clients);
  } catch (err) {
    // Relying on your global error handler from server.js
    next(err); 
  }
});

// POST a new client
router.post('/', async (req, res, next) => {
  try {
    // Pass the connection pool and request body data to the model method
    const newClient = await Client.create(req.db, req.body);
    res.status(201).json(newClient);
  } catch (err) {
    // If it's a validation/duplicate key error, send a 400 bad request
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Client ID or unique attribute already exists.' });
    }
    next(err);
  }
});

module.exports = router;