const express = require('express');
const router = express.Router();
const Equipment = require('../models/Equipment');

// GET all equipment
router.get('/', async (req, res, next) => {
  try {
    // req.db is passed down from your server middleware pool
    const equipment = await Equipment.findAll(req.db);
    res.json(equipment);
  } catch (err) {
    next(err); // Delegates the error handling to your global middleware
  }
});

// POST a new piece of equipment
router.post('/', async (req, res, next) => {
  try {
    const newEquipment = await Equipment.create(req.db, req.body);
    res.status(201).json(newEquipment);
  } catch (err) {
    // Catch MySQL explicit duplicate unique key constraints
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Equipment ID already exists.' });
    }
    next(err);
  }
});

module.exports = router;