const express = require('express');
const router = express.Router();
const Rental = require('../models/Rental');

// GET all rentals (Automatically joins Client and Equipment details)
router.get('/', async (req, res, next) => {
  try {
    const rentals = await Rental.findAll(req.db);
    res.json(rentals);
  } catch (err) {
    next(err);
  }
});

// POST a new rental
router.post('/', async (req, res, next) => {
  try {
    // Note: ensure req.body contains clientTableId and equipmentTableId (the integer IDs)
    const newRental = await Rental.create(req.db, req.body);
    res.status(201).json(newRental);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Rental ID already exists.' });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'Invalid Client or Equipment reference ID.' });
    }
    next(err);
  }
});

// PUT / Update a rental by its internal primary key ID
router.put('/:id', async (req, res, next) => {
  try {
    const { startDate, endDate, totalCost, depositPaid, status } = req.body;
    const rentalId = req.params.id;

    const sql = `
      UPDATE rentals 
      SET start_date = ?, end_date = ?, total_cost = ?, deposit_paid = ?, status = ?
      WHERE id = ?
    `;

    const [result] = await req.db.query(sql, [
      startDate, endDate, totalCost, depositPaid, status, rentalId
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    res.json({ message: 'Rental updated successfully', updatedId: rentalId });
  } catch (err) {
    next(err);
  }
});

// DELETE a rental by its internal primary key ID
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await req.db.query('DELETE FROM rentals WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    res.json({ message: 'Rental deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;