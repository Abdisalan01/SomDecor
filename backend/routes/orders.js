const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { sendEmail } = require('../utils/email');

// GET stats (admin only) - must be before /:id
router.get('/stats', (req, res, next) => {
  if (!req.session?.admin) return res.status(401).json({ error: 'Unauthorized' });
  next();
}, async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const [today, thisMonth, lastMonth, thisYear, monthlyData] = await Promise.all([
      Order.aggregate([{ $match: { createdAt: { $gte: startOfToday } } }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { createdAt: { $gte: startOfYear } } }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { createdAt: { $gte: startOfYear } } }, { $group: { _id: { $month: '$createdAt' }, total: { $sum: '$total' }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
    ]);
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    res.json({
      today: { total: today[0]?.total || 0, count: today[0]?.count || 0 },
      thisMonth: { total: thisMonth[0]?.total || 0, count: thisMonth[0]?.count || 0 },
      lastMonth: { total: lastMonth[0]?.total || 0, count: lastMonth[0]?.count || 0 },
      thisYear: { total: thisYear[0]?.total || 0, count: thisYear[0]?.count || 0 },
      chartData: monthlyData.map(m => ({ month: monthNames[m._id - 1], total: m.total, count: m.count }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create order (public - for checkout)
router.post('/', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET all orders (admin only) - orders OR admins OR superAdmin
router.get('/', async (req, res) => {
  if (!req.session?.admin) return res.status(401).json({ error: 'Unauthorized' });
  const perms = req.session.permissions || [];
  const canAccess = perms.includes('orders') || perms.includes('admins') || req.session.isSuperAdmin;
  if (!canAccess) return res.status(403).json({ error: 'Forbidden' });
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE orders (admin only) - body: { ids: [] } for selected, or empty body for all
router.delete('/', async (req, res) => {
  if (!req.session?.admin) return res.status(401).json({ error: 'Unauthorized' });
  const perms = req.session.permissions || [];
  const canAccess = perms.includes('orders') || perms.includes('admins') || req.session.isSuperAdmin;
  if (!canAccess) return res.status(403).json({ error: 'Forbidden' });
  try {
    const ids = req.body?.ids;
    const result = ids && Array.isArray(ids) && ids.length > 0
      ? await Order.deleteMany({ _id: { $in: ids } })
      : await Order.deleteMany({});
    res.json({ deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update order status (admin only)
router.put('/:id', async (req, res) => {
  if (!req.session?.admin) return res.status(401).json({ error: 'Unauthorized' });
  const perms = req.session.permissions || [];
  const canAccess = perms.includes('orders') || perms.includes('admins') || req.session.isSuperAdmin;
  if (!canAccess) return res.status(403).json({ error: 'Forbidden' });
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const prevStatus = order.status;
    order.status = req.body.status || order.status;
    await order.save();
    if (order.status === 'done' && prevStatus !== 'done' && order.customer?.email) {
      await sendEmail({
        to: order.customer.email,
        subject: 'SomDecor - Macmiil qanacsan, qanacsanaantaada ma kusoo gaartay?',
        text: `Macmiil qanacsan,\n\nAdeeggaaga waa dhameystirnay. Qanacsanaantaada ma kusoo gaartay? Waad nala soo xiriiri kartaa haddii aad wax la xiriirto.\n\nMahadsanid,\nSomDecor`
      });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
