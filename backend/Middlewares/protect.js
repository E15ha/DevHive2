// middleware/protect.js
const jwt = require('jsonwebtoken');
const User = require('../Models/User');

const protect = async (req, res, next) => {
  try {
    // allow CORS preflight
    if (req.method === 'OPTIONS') return res.sendStatus(200);

    // 1) token: Authorization header ya cookie (optional)
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null;

    // NOTE: cookie use karni ho to app.js me cookie-parser enable zaroor karein
    const cookieToken = req.cookies?.token || null;

    const token = bearer || cookieToken;
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // 2) verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // prefer decoded.userId; fallback decoded.id for legacy tokens
    const uid = decoded.userId || decoded.id;
    if (!uid) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    // 3) user existence
    const user = await User.findById(uid).select('_id role email');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });

    // 4) attach normalized user
    req.user = { userId: user._id.toString(), role: user.role, email: user.email };
    next();
  } catch (err) {
    console.error('protect error:', err.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
