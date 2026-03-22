const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  initial: { type: String, required: true },
  review: { type: String, required: true },
  rating: { type: Number, default: 5 },
  avatarColor: { type: String, default: 'sage' },
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);
