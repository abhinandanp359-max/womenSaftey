// ============================================================
// models/Location.js — Stores live location snapshots
// ============================================================
const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    // Whether this location was captured during an active SOS
    isSOS: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Auto-expire old non-SOS location records after 24 hours to save storage
locationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('Location', locationSchema);
