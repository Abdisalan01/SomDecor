const express = require('express');
const router = express.Router();
const path = require('path');
const Product = require('../models/Product');
const upload = require('../config/multer');

function parseProductBody(body) {
  const feat = body.featured;
  return {
    name: body.name,
    price: parseFloat(body.price) || 0,
    category: body.category || 'decor',
    color: body.color || '',
    size: body.size || 'medium',
    material: body.material || '',
    image: body.image, // set by route
    description: body.description || '',
    rating: parseFloat(body.rating) || 4.5,
    featured: feat === 'true' || feat === true || feat === 'on'
  };
}

// GET all products
router.get('/', async (req, res) => {
  try {
    const { category, featured } = req.query;
    let query = {};
    if (category) query.category = category;
    if (featured !== undefined) query.featured = featured === 'true';
    const products = await Product.find(query).sort({ order: 1, createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create product (JSON or multipart with image)
router.post('/', (req, res, next) => {
  upload.single('imageFile')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed' });
    next();
  });
}, async (req, res) => {
  try {
    const body = req.body || {};
    const data = parseProductBody(body);
    data.image = req.file ? '/uploads/' + req.file.filename : (body.image ?? '');
    const product = new Product(data);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update product (JSON or multipart with image)
router.put('/:id', (req, res, next) => {
  upload.single('imageFile')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed' });
    next();
  });
}, async (req, res) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found' });
    const body = req.body || {};
    const data = parseProductBody(body);
    data.image = req.file ? '/uploads/' + req.file.filename : (body.image !== undefined ? body.image : existing.image);
    const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE product
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
