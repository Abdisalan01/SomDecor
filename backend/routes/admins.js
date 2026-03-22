const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

// GET all admins (super admin first, then sub-admins)
router.get('/', async (req, res) => {
  try {
    const admins = await Admin.find({}, { passwordHash: 0 }).sort({ isSuperAdmin: -1, createdAt: -1 });
    res.json(admins);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single admin
router.get('/:id', async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id).select('-passwordHash');
    if (!admin) return res.status(404).json({ error: 'Admin not found' });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create admin
router.post('/', async (req, res) => {
  try {
    const { username, password, permissions } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    const existing = await Admin.findOne({ username: username.trim().toLowerCase() });
    if (existing) return res.status(400).json({ error: 'Username already exists' });
    const hash = await bcrypt.hash(password, 10);
    const perms = Array.isArray(permissions) ? permissions.filter(p => ['products','banners','testimonials','admins','orders'].includes(p)) : ['products'];
    const admin = new Admin({ username: username.trim().toLowerCase(), passwordHash: hash, permissions: perms });
    await admin.save();
    res.status(201).json({ _id: admin._id, username: admin.username, permissions: admin.permissions });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update admin (sub-admins: edit username, permissions or reset password; super admin: password only)
router.put('/:id', async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ error: 'Admin not found' });
    if (!admin.isSuperAdmin) {
      if (req.body.permissions !== undefined) {
        admin.permissions = Array.isArray(req.body.permissions)
          ? req.body.permissions.filter(p => ['products','banners','testimonials','admins','orders'].includes(p))
          : admin.permissions;
      }
      if (req.body.username && req.body.username.trim()) {
        const newUsername = req.body.username.trim().toLowerCase();
        if (newUsername !== admin.username) {
          const existing = await Admin.findOne({ username: newUsername });
          if (existing) return res.status(400).json({ error: 'Username already exists' });
          admin.username = newUsername;
        }
      }
    }
    if (req.body.newPassword && req.body.newPassword.length >= 6) {
      admin.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
    }
    await admin.save();
    res.json({ _id: admin._id, username: admin.username, permissions: admin.permissions, isSuperAdmin: admin.isSuperAdmin });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE admin (sub-admins only; super admin cannot be deleted)
router.delete('/:id', async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ error: 'Admin not found' });
    if (admin.isSuperAdmin) return res.status(403).json({ error: 'Cannot delete primary admin' });
    await Admin.findByIdAndDelete(req.params.id);
    res.json({ message: 'Admin deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
