const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
  permissions: {
    type: [String],
    enum: ['products', 'banners', 'testimonials', 'admins', 'orders'],
    default: ['products']
  },
  isSuperAdmin: { type: Boolean, default: false }
}, { timestamps: true });

adminSchema.methods.checkPassword = function(password) {
  return bcrypt.compare(password, this.passwordHash);
};

module.exports = mongoose.model('Admin', adminSchema);
