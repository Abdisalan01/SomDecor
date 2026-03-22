const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  price: Number,
  quantity: Number,
  subtotal: Number
});

const orderSchema = new mongoose.Schema({
  customer: {
    name: String,
    firstName: String,
    lastName: String,
    email: { type: String, required: true },
    phone: String,
    address: String,
    city: String,
    zip: String
  },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  shipping: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'done'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
