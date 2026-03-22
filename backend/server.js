require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ type: (req) => req.headers['content-type']?.includes('application/json') }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'somdecor-admin-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'lax',
    path: '/'
  }
}));

// API routes FIRST (before static) so /api/* is handled correctly
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admins', (req, res, next) => {
  if (!req.session?.admin) return res.status(401).json({ error: 'Unauthorized' });
  if (!req.session.permissions?.includes('admins')) return res.status(403).json({ error: 'Forbidden' });
  next();
}, require('./routes/admins'));

// Middleware: permission-based protection (write needs permission; GET public for shop display)
function requirePermission(perm) {
  return (req, res, next) => {
    if (req.method === 'GET') return next();
    if (!req.session?.admin) return res.status(401).json({ error: 'Unauthorized. Please login.' });
    if (!req.session.permissions?.includes(perm)) return res.status(403).json({ error: 'Forbidden. No permission.' });
    next();
  };
}

app.use('/api/products', requirePermission('products'), require('./routes/products'));
app.use('/api/banners', requirePermission('banners'), require('./routes/banners'));
app.use('/api/testimonials', requirePermission('testimonials'), require('./routes/testimonials'));
app.use('/api/orders', require('./routes/orders'));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Serve frontend static files
app.use(express.static(path.join(__dirname, '..')));

// Admin static - require login + permission check (dashboard hidden from sub-admins)
const PAGE_PERMS = { 'products.html': 'products', 'banners.html': 'banners', 'testimonials.html': 'testimonials', 'admins.html': 'admins', 'orders.html': 'orders' };
const ALL_PERMS = ['products', 'banners', 'testimonials', 'admins', 'orders'];
app.use('/admin', (req, res, next) => {
  const p = (req.path || '').toLowerCase();
  const file = p.replace(/^\//, '');
  const isLoginPage = p === '/login.html' || p === '/login' || p.endsWith('login');
  if (isLoginPage) {
    if (req.session?.admin) {
      const perms = req.session.permissions || [];
      const first = ['products.html', 'banners.html', 'testimonials.html', 'admins.html', 'orders.html'].find(f => perms.includes(PAGE_PERMS[f]));
      return res.redirect('/admin/' + (first || 'products.html'));
    }
    return next();
  }
  if (!req.session?.admin) return res.redirect('/admin/login.html');
  const perms = req.session.permissions || [];
  const isPrimaryAdmin = ALL_PERMS.every(perm => perms.includes(perm));
  if ((file === '' || file === 'index.html') && !isPrimaryAdmin) {
    const first = ['products.html', 'banners.html', 'testimonials.html', 'admins.html', 'orders.html'].find(f => perms.includes(PAGE_PERMS[f]));
    return res.redirect('/admin/' + (first || 'products.html'));
  }
  const needPerm = PAGE_PERMS[file];
  if (needPerm && !perms.includes(needPerm)) {
    const first = ['products.html', 'banners.html', 'testimonials.html', 'admins.html', 'orders.html'].find(f => perms.includes(PAGE_PERMS[f]));
    return res.redirect('/admin/' + (first || 'products.html'));
  }
  next();
}, express.static(path.join(__dirname, '..', 'admin')));

app.get('/api', (req, res) => {
  res.json({
    message: 'SomDecor API',
    endpoints: {
      products: '/api/products',
      banners: '/api/banners',
      testimonials: '/api/testimonials',
      orders: '/api/orders'
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
