// ============================================================
// routes/sos.js — Trigger SOS alert to emergency contacts
// ============================================================
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Location = require('../models/Location');
const { protect } = require('../middleware/auth');

// ── POST /api/sos/trigger ─────────────────────────────────────
// Trigger SOS: send alert emails to all emergency contacts
router.post('/trigger', protect, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    // Fetch user with emergency contacts
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.emergencyContacts.length === 0) {
      return res.status(400).json({
        message: 'No emergency contacts found. Please add at least one contact.',
      });
    }

    // Save this as an SOS location record
    if (latitude && longitude) {
      await Location.create({
        userId: req.user.id,
        latitude,
        longitude,
        isSOS: true,
      });
    }

    // Build Google Maps link (or OpenStreetMap if no lat/lng)
    const mapsLink =
      latitude && longitude
        ? `https://www.google.com/maps?q=${latitude},${longitude}`
        : 'Location not available';

    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    // ── Console log (always — simulates SMS) ─────────────────
    console.log('\n🚨 SOS TRIGGERED!');
    console.log(`User: ${user.name} (${user.phone})`);
    console.log(`Location: ${mapsLink}`);
    console.log(`Time: ${timestamp}`);
    console.log('Emergency contacts being alerted:');
    user.emergencyContacts.forEach((c) =>
      console.log(`  → ${c.name} | ${c.phone} | ${c.email}`)
    );

    // ── Email via Nodemailer ──────────────────────────────────
    let emailResults = [];

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS &&
        process.env.EMAIL_USER !== 'your_gmail@gmail.com') {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // Send email to every emergency contact
      const emailPromises = user.emergencyContacts.map((contact) => {
        const mailOptions = {
          from: `"SafeGuard Alert 🚨" <${process.env.EMAIL_USER}>`,
          to: contact.email,
          subject: `🚨 SOS Alert from ${user.name} — Immediate Attention Needed!`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
              <div style="background:linear-gradient(135deg,#e74c3c,#c0392b);padding:30px;text-align:center;">
                <h1 style="color:#fff;margin:0;font-size:28px;">🚨 EMERGENCY ALERT</h1>
              </div>
              <div style="padding:30px;">
                <p style="font-size:18px;color:#333;">Dear <strong>${contact.name}</strong>,</p>
                <p style="font-size:16px;color:#555;">
                  <strong>${user.name}</strong> has triggered an emergency SOS alert and may need immediate help.
                </p>
                <div style="background:#fff3f3;border-left:4px solid #e74c3c;padding:20px;border-radius:8px;margin:20px 0;">
                  <p style="margin:0 0 10px;"><strong>👤 Name:</strong> ${user.name}</p>
                  <p style="margin:0 0 10px;"><strong>📱 Phone:</strong> ${user.phone}</p>
                  <p style="margin:0 0 10px;"><strong>🕐 Time:</strong> ${timestamp}</p>
                  <p style="margin:0;"><strong>📍 Last Known Location:</strong><br/>
                    <a href="${mapsLink}" style="color:#e74c3c;font-weight:bold;">View on Google Maps →</a>
                  </p>
                </div>
                <p style="color:#e74c3c;font-weight:bold;font-size:16px;">Please contact ${user.name} immediately or alert local authorities.</p>
              </div>
              <div style="background:#f8f8f8;padding:15px;text-align:center;color:#999;font-size:12px;">
                Sent by SafeGuard — Women Safety Companion
              </div>
            </div>
          `,
        };
        return transporter.sendMail(mailOptions);
      });

      emailResults = await Promise.allSettled(emailPromises);

      const successCount = emailResults.filter((r) => r.status === 'fulfilled').length;
      console.log(`📧 Emails sent: ${successCount}/${user.emergencyContacts.length}`);
    } else {
      console.log('📧 Email not configured — set EMAIL_USER and EMAIL_PASS in .env to enable real emails');
    }

    res.json({
      message: 'SOS triggered successfully',
      contactsAlerted: user.emergencyContacts.length,
      location: { latitude, longitude, mapsLink },
      timestamp,
    });
  } catch (err) {
    console.error('SOS error:', err);
    res.status(500).json({ message: 'Failed to trigger SOS' });
  }
});

module.exports = router;
