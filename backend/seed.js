require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const Banner = require('./models/Banner');
const Testimonial = require('./models/Testimonial');
const Order = require('./models/Order');
const Admin = require('./models/Admin');

const products = [
  { name: "Ceramic Table Lamp", price: 89.99, category: "lighting", color: "cream", size: "medium", material: "ceramic", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop", description: "Handcrafted ceramic base with a linen shade.", rating: 4.8, featured: true },
  { name: "Walnut Side Table", price: 249.99, category: "furniture", color: "brown", size: "medium", material: "wood", image: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=600&h=600&fit=crop", description: "Solid walnut construction with clean lines.", rating: 4.9, featured: true },
  { name: "Terracotta Vase Set", price: 45.99, category: "decor", color: "terracotta", size: "small", material: "ceramic", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&h=600&fit=crop", description: "Set of three hand-thrown terracotta vases.", rating: 4.7, featured: true },
  { name: "Brass Chandelier", price: 349.99, category: "lighting", color: "gold", size: "large", material: "metal", image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&h=600&fit=crop", description: "Elegant brass chandelier with six arms.", rating: 4.9 },
  { name: "Velvet Accent Chair", price: 429.99, category: "furniture", color: "green", size: "medium", material: "fabric", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=600&fit=crop", description: "Luxurious sage green velvet upholstery.", rating: 4.8 },
  { name: "Woven Wall Hanging", price: 79.99, category: "decor", color: "natural", size: "medium", material: "fabric", image: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=600&h=600&fit=crop", description: "Handwoven macramé wall art.", rating: 4.6 },
  { name: "Floor Reading Lamp", price: 159.99, category: "lighting", color: "black", size: "large", material: "metal", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop", description: "Adjustable floor lamp with marble base.", rating: 4.7 },
  { name: "Oak Bookshelf", price: 399.99, category: "furniture", color: "brown", size: "large", material: "wood", image: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=600&h=600&fit=crop", description: "Five-tier solid oak bookshelf.", rating: 4.8 },
  { name: "Abstract Canvas Art", price: 129.99, category: "decor", color: "multi", size: "medium", material: "canvas", image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600&h=600&fit=crop", description: "Original abstract artwork in warm earth tones.", rating: 4.9 },
  { name: "Pendant Light Trio", price: 189.99, category: "lighting", color: "white", size: "medium", material: "glass", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&h=600&fit=crop", description: "Set of three glass pendant lights.", rating: 4.7 },
  { name: "Linen Sofa", price: 899.99, category: "furniture", color: "cream", size: "large", material: "fabric", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop", description: "Three-seater sofa in soft cream linen.", rating: 4.9 },
  { name: "Candle Holder Set", price: 34.99, category: "decor", color: "black", size: "small", material: "ceramic", image: "https://images.unsplash.com/photo-1602874801006-4e411e59a925?w=600&h=600&fit=crop", description: "Ceramic candle holders in matte black.", rating: 4.5 },
];

const banners = [
  { title: "Up to 30% Off", subtitle: "Spring Collection. Transform your space with our curated selection.", image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1400&h=600&fit=crop", buttonText: "Shop Sale", buttonLink: "products.html", badge: "Limited Time", gradient: "walnut", order: 0, active: true },
  { title: "Free Shipping Over $150", subtitle: "No code needed. Complimentary delivery on all qualifying orders.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1400&h=600&fit=crop", buttonText: "Start Shopping", buttonLink: "products.html", badge: "Free Delivery", gradient: "charcoal", order: 1, active: true },
  { title: "New Arrivals 2025", subtitle: "Discover the latest pieces from our Spring collection.", image: "https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?w=1400&h=600&fit=crop", buttonText: "Explore New", buttonLink: "products.html", badge: "New", gradient: "terracotta", order: 2, active: true },
  { title: "Weekend Flash Sale", subtitle: "Up to 40% off on selected lighting and decor. Ends Sunday midnight.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1400&h=600&fit=crop", buttonText: "Shop Now", buttonLink: "products.html", badge: "Flash Sale", gradient: "walnut", order: 3, active: true },
];

const testimonials = [
  { name: "Sarah M.", initial: "S", review: "Beautiful quality and fast shipping. The ceramic lamp transformed my living room! I get compliments every time someone visits.", rating: 5, avatarColor: "sage", featured: false, active: true },
  { name: "James K.", initial: "J", review: "SomDecor has the best curated selection. Every piece feels special and well-made. I've furnished my entire home from here!", rating: 5, avatarColor: "terracotta", featured: true, active: true },
  { name: "Amira L.", initial: "A", review: "The velvet chair is stunning. Customer service was exceptional too. They helped me choose the perfect shade for my space.", rating: 5, avatarColor: "terracotta", featured: false, active: true },
  { name: "David R.", initial: "D", review: "Fast delivery and the oak bookshelf exceeded my expectations. Solid construction and beautiful finish. Will definitely order again!", rating: 5, avatarColor: "sage", featured: false, active: true },
  { name: "Emma W.", initial: "E", review: "The abstract canvas art is the centerpiece of my living room. Everyone asks where I got it. SomDecor never disappoints!", rating: 4.5, avatarColor: "terracotta", featured: false, active: true },
  { name: "Michael T.", initial: "M", review: "From lamps to furniture, every item has been top quality. The free shipping over $150 is a great perk. Highly recommend!", rating: 5, avatarColor: "sage", featured: true, active: true },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/somdecor');
  await Product.deleteMany({});
  await Banner.deleteMany({});
  await Testimonial.deleteMany({});
  await Order.deleteMany({});
  const superUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const hash = await bcrypt.hash((process.env.ADMIN_PASSWORD || 'admin123').trim(), 10);
  await Admin.findOneAndUpdate(
    { username: superUser },
    { $set: { passwordHash: hash, permissions: ['products','banners','testimonials','admins'] } },
    { upsert: true }
  );
  console.log(`Super admin ready: ${superUser} / ${process.env.ADMIN_PASSWORD || 'admin123'}`);
  const insertedProducts = await Product.insertMany(products);
  await Banner.insertMany(banners);
  await Testimonial.insertMany(testimonials);
  const now = new Date();
  const sampleOrders = [
    { customer: { firstName: 'Emma', lastName: 'W.', email: 'emma@example.com', address: '555 Cedar Ln', city: 'Austin', zip: '78701' }, items: [{ productId: insertedProducts[8]._id, name: 'Abstract Canvas Art', price: 129.99, quantity: 1, subtotal: 129.99 }], subtotal: 129.99, shipping: 9.99, total: 139.98, createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0) },
    { customer: { firstName: 'Sarah', lastName: 'M.', email: 'sarah@example.com', address: '123 Main St', city: 'New York', zip: '10001' }, items: [{ productId: insertedProducts[0]._id, name: 'Ceramic Table Lamp', price: 89.99, quantity: 2, subtotal: 179.98 }], subtotal: 179.98, shipping: 0, total: 179.98, createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 14, 30) },
    { customer: { firstName: 'James', lastName: 'K.', email: 'james@example.com', address: '456 Oak Ave', city: 'Boston', zip: '02101' }, items: [{ productId: insertedProducts[1]._id, name: 'Walnut Side Table', price: 249.99, quantity: 1, subtotal: 249.99 }], subtotal: 249.99, shipping: 9.99, total: 259.98, createdAt: new Date(now.getFullYear(), now.getMonth(), 5, 10, 0) },
    { customer: { firstName: 'Amira', lastName: 'L.', email: 'amira@example.com', address: '789 Pine Rd', city: 'Chicago', zip: '60601' }, items: [{ productId: insertedProducts[4]._id, name: 'Velvet Accent Chair', price: 429.99, quantity: 1, subtotal: 429.99 }], subtotal: 429.99, shipping: 0, total: 429.99, createdAt: new Date(now.getFullYear(), now.getMonth() - 1, 15, 16, 45) },
    { customer: { firstName: 'David', lastName: 'R.', email: 'david@example.com', address: '321 Elm St', city: 'Seattle', zip: '98101' }, items: [{ productId: insertedProducts[7]._id, name: 'Oak Bookshelf', price: 399.99, quantity: 1, subtotal: 399.99 }, { productId: insertedProducts[2]._id, name: 'Terracotta Vase Set', price: 45.99, quantity: 2, subtotal: 91.98 }], subtotal: 491.97, shipping: 0, total: 491.97, createdAt: new Date(now.getFullYear(), now.getMonth() - 2, 20, 9, 15) }
  ];
  await Order.insertMany(sampleOrders);
  console.log('Database seeded successfully!');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
