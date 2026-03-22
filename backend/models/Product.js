const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true, enum: ['lighting', 'furniture', 'decor'] },
  color: { type: String, default: '' },
  size: { type: String, default: 'medium', enum: ['small', 'medium', 'large'] },
  material: { type: String, default: '' },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  rating: { type: Number, default: 4.5 },
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
