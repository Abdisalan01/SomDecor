const express = require('express');
const router = express.Router();
const Banner = require('../models/Banner');
const upload = require('../config/multer-banners');

function parseBannerBody(body) {
  const b = body || {};
  return {
    title: (b.title || '').toString().trim(),
    subtitle: (b.subtitle || '').toString().trim(),
    image: b.image,
    buttonText: (b.buttonText || 'Shop Now').toString().trim(),
    buttonLink: (b.buttonLink || 'products.html').toString().trim(),
    badge: (b.badge || '').toString().trim(),
    gradient: (b.gradient || 'walnut').toString().trim(),
    order: parseInt(b.order, 10) || 0,
    active: b.active === 'true' || b.active === true || b.active === 'on'
  };
}

// GET all banners
router.get('/', async (req, res) => {
  try {
    const { active } = req.query;
    let query = {};
    if (active !== undefined) query.active = active === 'true';
    const banners = await Banner.find(query).sort({ order: 1, createdAt: -1 });
    res.json(banners);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single banner
router.get('/:id', async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) return res.status(404).json({ error: 'Banner not found' });
    res.json(banner);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create banner (JSON or multipart with image)
router.post('/', upload.single('imageFile'), async (req, res) => {
  try {
    const body = req.body || {};
    const data = parseBannerBody(body);
    data.image = req.file ? '/uploads/' + req.file.filename : (body.image ?? '');
    if (!data.title) return res.status(400).json({ error: 'Title is required' });
    if (!data.image) return res.status(400).json({ error: 'Image is required: please upload an image file' });
    const banner = new Banner(data);
    await banner.save();
    res.status(201).json(banner);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update banner (JSON or multipart with image)
router.put('/:id', upload.single('imageFile'), async (req, res) => {
  try {
    const existing = await Banner.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Banner not found' });
    const body = req.body || {};
    const data = parseBannerBody(body);
    data.image = req.file ? '/uploads/' + req.file.filename : (body.image !== undefined ? body.image : existing.image);
    const banner = await Banner.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json(banner);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE banner
router.delete('/:id', async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ error: 'Banner not found' });
    res.json({ message: 'Banner deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
