// ============================================================
// routes/contacts.js — Emergency Contacts CRUD
// ============================================================
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// ── GET /api/contacts ─────────────────────────────────────────
// List all emergency contacts for logged-in user
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('emergencyContacts');
    res.json(user.emergencyContacts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch contacts' });
  }
});

// ── POST /api/contacts ────────────────────────────────────────
// Add a new emergency contact
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, relationship } = req.body;

    if (!name || !phone || !email) {
      return res.status(400).json({ message: 'Name, phone, and email are required' });
    }

    const user = await User.findById(req.user.id);

    // Enforce a reasonable max of 5 contacts
    if (user.emergencyContacts.length >= 5) {
      return res.status(400).json({ message: 'Maximum 5 emergency contacts allowed' });
    }

    user.emergencyContacts.push({ name, phone, email, relationship });
    await user.save();

    res.status(201).json(user.emergencyContacts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add contact' });
  }
});

// ── PUT /api/contacts/:contactId ──────────────────────────────
// Update an existing emergency contact by its sub-document ID
router.put('/:contactId', async (req, res) => {
  try {
    const { name, phone, email, relationship } = req.body;
    const user = await User.findById(req.user.id);

    const contact = user.emergencyContacts.id(req.params.contactId);
    if (!contact) return res.status(404).json({ message: 'Contact not found' });

    if (name) contact.name = name;
    if (phone) contact.phone = phone;
    if (email) contact.email = email;
    if (relationship) contact.relationship = relationship;

    await user.save();
    res.json(user.emergencyContacts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update contact' });
  }
});

// ── DELETE /api/contacts/:contactId ───────────────────────────
// Remove an emergency contact
router.delete('/:contactId', async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const contact = user.emergencyContacts.id(req.params.contactId);
    if (!contact) return res.status(404).json({ message: 'Contact not found' });

    contact.deleteOne();
    await user.save();

    res.json(user.emergencyContacts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete contact' });
  }
});

module.exports = router;
