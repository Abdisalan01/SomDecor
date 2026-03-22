const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const username = (req.body?.username || '').trim().toLowerCase();
    const password = (req.body?.password || '').trim();
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    const admin = await Admin.findOne({ username });
    if (!admin || !(await admin.checkPassword(password))) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    req.session.admin = true;
    req.session.adminId = admin._id.toString();
    req.session.permissions = admin.permissions || [];
    req.session.isSuperAdmin = admin.isSuperAdmin || false;
    req.session.save((err) => {
      if (err) return res.status(500).json({ error: 'Session error' });
      res.json({ success: true, permissions: admin.permissions });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/check
router.get('/check', (req, res) => {
  if (req.session && req.session.admin) {
    return res.json({ authenticated: true, permissions: req.session.permissions || [], isSuperAdmin: req.session.isSuperAdmin });
  }
  res.status(401).json({ authenticated: false });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.json({ success: true });
  });
});

module.exports = router;
