// ============================================================
// middleware/auth.js — JWT authentication middleware
// ============================================================
const jwt = require('jsonwebtoken');

/**
 * Protect routes: verifies Bearer token in Authorization header.
 * Attaches decoded user payload to req.user.
 */
const protect = (req, res, next) => {
  // Extract token from "Authorization: Bearer <token>"
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

module.exports = { protect };
