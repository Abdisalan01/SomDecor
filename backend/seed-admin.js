// Create or reset super admin (admin/admin123) - does NOT delete other data
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

async function seedAdmin() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/somdecor');
  const username = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || 'admin123').trim();
  const hash = await bcrypt.hash(password, 10);
  await Admin.findOneAndUpdate(
    { username },
    { $set: { passwordHash: hash, permissions: ['products','banners','testimonials','admins','orders'], isSuperAdmin: true } },
    { upsert: true }
  );
  console.log(`Admin ready: ${username} / ${password}`);
  process.exit(0);
}
seedAdmin().catch(e => { console.error(e); process.exit(1); });
