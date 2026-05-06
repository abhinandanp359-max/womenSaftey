// ============================================================
// routes/location.js — Store & retrieve live location
// ============================================================
const express = require('express');
const router = express.Router();
const Location = require('../models/Location');
const { protect } = require('../middleware/auth');

// ── POST /api/location/update ─────────────────────────────────
// Save current location (called by frontend every 5-10s during tracking)
router.post('/update', protect, async (req, res) => {
  try {
    const { latitude, longitude, isSOS } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'latitude and longitude are required' });
    }

    const location = await Location.create({
      userId: req.user.id,
      latitude,
      longitude,
      isSOS: isSOS || false,
    });

    // Also broadcast via Socket.io to anyone watching this user's room
    const io = req.app.get('io');
    io.to(req.user.id.toString()).emit('receive-location', {
      lat: latitude,
      lng: longitude,
      timestamp: Date.now(),
    });

    res.status(201).json({ message: 'Location saved', location });
  } catch (err) {
    console.error('Location update error:', err);
    res.status(500).json({ message: 'Failed to save location' });
  }
});

// ── GET /api/location/live/:userId ────────────────────────────
// Get the most recent location for a user (used by shared tracking link)
// This is a PUBLIC endpoint — no auth required (anyone with the link can view)
router.get('/live/:userId', async (req, res) => {
  try {
    const location = await Location.findOne({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .select('latitude longitude createdAt');

    if (!location) {
      return res.status(404).json({ message: 'No location data found for this user' });
    }

    res.json(location);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch location' });
  }
});

module.exports = router;
