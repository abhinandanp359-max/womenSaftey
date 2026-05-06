// ============================================================
// server.js — Main entry point for the Women Safety backend
// ============================================================
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const server = http.createServer(app); // Wrap Express with HTTP for Socket.io

// ── Socket.io setup ──────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Make `io` accessible in route handlers via req.io
app.set('io', io);

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api/location', require('./routes/location'));
app.use('/api/sos', require('./routes/sos'));

// Health check
app.get('/', (req, res) => res.json({ message: 'Women Safety API running ✅' }));

// ── Socket.io events ──────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('🔗 Client connected:', socket.id);

  // Client joins a room identified by their userId for targeted broadcasts
  socket.on('join-room', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });

  // Client sends live location; broadcast to anyone watching that userId's room
  socket.on('send-location', ({ userId, lat, lng }) => {
    // Broadcast to all watchers of this userId (e.g., emergency contacts viewing share link)
    socket.to(userId).emit('receive-location', { lat, lng, timestamp: Date.now() });
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// ── MongoDB Connection ────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
