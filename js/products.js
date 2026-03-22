// Product data - static fallback when API unavailable
const staticProducts = [
    { id: 1, name: "Ceramic Table Lamp", price: 89.99, category: "lighting", color: "cream", size: "medium", material: "ceramic", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop", description: "Handcrafted ceramic base with a linen shade.", rating: 4.8 },
    { id: 2, name: "Walnut Side Table", price: 249.99, category: "furniture", color: "brown", size: "medium", material: "wood", image: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=600&h=600&fit=crop", description: "Solid walnut construction with clean lines.", rating: 4.9 },
    { id: 3, name: "Terracotta Vase Set", price: 45.99, category: "decor", color: "terracotta", size: "small", material: "ceramic", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&h=600&fit=crop", description: "Set of three hand-thrown terracotta vases.", rating: 4.7 },
    { id: 4, name: "Brass Chandelier", price: 349.99, category: "lighting", color: "gold", size: "large", material: "metal", image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&h=600&fit=crop", description: "Elegant brass chandelier with six arms.", rating: 4.9 },
    { id: 5, name: "Velvet Accent Chair", price: 429.99, category: "furniture", color: "green", size: "medium", material: "fabric", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=600&fit=crop", description: "Luxurious sage green velvet upholstery.", rating: 4.8 },
    { id: 6, name: "Woven Wall Hanging", price: 79.99, category: "decor", color: "natural", size: "medium", material: "fabric", image: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=600&h=600&fit=crop", description: "Handwoven macramé wall art.", rating: 4.6 },
    { id: 7, name: "Floor Reading Lamp", price: 159.99, category: "lighting", color: "black", size: "large", material: "metal", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop", description: "Adjustable floor lamp with marble base.", rating: 4.7 },
    { id: 8, name: "Oak Bookshelf", price: 399.99, category: "furniture", color: "brown", size: "large", material: "wood", image: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=600&h=600&fit=crop", description: "Five-tier solid oak bookshelf.", rating: 4.8 },
    { id: 9, name: "Abstract Canvas Art", price: 129.99, category: "decor", color: "multi", size: "medium", material: "canvas", image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600&h=600&fit=crop", description: "Original abstract artwork in warm earth tones.", rating: 4.9 },
    { id: 10, name: "Pendant Light Trio", price: 189.99, category: "lighting", color: "white", size: "medium", material: "glass", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&h=600&fit=crop", description: "Set of three glass pendant lights.", rating: 4.7 },
    { id: 11, name: "Linen Sofa", price: 899.99, category: "furniture", color: "cream", size: "large", material: "fabric", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop", description: "Three-seater sofa in soft cream linen.", rating: 4.9 },
    { id: 12, name: "Candle Holder Set", price: 34.99, category: "decor", color: "black", size: "small", material: "ceramic", image: "https://images.unsplash.com/photo-1602874801006-4e411e59a925?w=600&h=600&fit=crop", description: "Ceramic candle holders in matte black.", rating: 4.5 },
];

// Products from API (populated async)
let products = [...staticProducts];

function getImageUrl(img) {
    if (!img) return '';
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    const base = window.API_BASE || '';
    return base + (img.startsWith('/') ? img : '/' + img);
}

function normalizeProduct(p) {
    const normalized = { ...p, id: p._id || p.id };
    if (p.image) normalized.image = getImageUrl(p.image);
    return normalized;
}

async function loadProductsFromAPI() {
    const apiUrl = (window.API_BASE || '') + '/api/products';
    try {
        const res = await fetch(apiUrl);
        if (res.ok) {
            const data = await res.json();
            products = (data || []).map(normalizeProduct);
            window.productsFromAPI = true;
            return products;
        }
        throw new Error(`API returned ${res.status}`);
    } catch (e) {
        console.warn('Products API unavailable, using static fallback:', e.message);
        products = staticProducts.map((p, i) => ({ ...p, id: p.id || i + 1 }));
        window.productsFromAPI = false;
        return products;
    }
}

// Get products with optional category filter
function getProducts(category = null) {
    if (category) {
        return products.filter(p => p.category === category);
    }
    return products;
}

// Filter products by multiple criteria
function filterProducts(filters = {}) {
    let result = [...products];
    
    if (filters.category) result = result.filter(p => p.category === filters.category);
    if (filters.search) {
        const term = filters.search.toLowerCase();
        result = result.filter(p => 
            p.name.toLowerCase().includes(term) || 
            p.description.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
        );
    }
    if (filters.color) result = result.filter(p => p.color === filters.color);
    if (filters.size) result = result.filter(p => p.size === filters.size);
    if (filters.material) result = result.filter(p => p.material === filters.material);
    if (filters.minPrice != null) result = result.filter(p => p.price >= filters.minPrice);
    if (filters.maxPrice != null) result = result.filter(p => p.price <= filters.maxPrice);
    if (filters.rating) result = result.filter(p => p.rating >= filters.rating);
    
    return result;
}

// Get unique filter options
const filterOptions = {
    colors: ['cream', 'brown', 'terracotta', 'gold', 'green', 'natural', 'black', 'white', 'multi'],
    sizes: ['small', 'medium', 'large'],
    materials: ['ceramic', 'wood', 'metal', 'fabric', 'glass', 'canvas'],
    priceRanges: [
        { label: 'Under $50', min: 0, max: 50 },
        { label: '$50 - $150', min: 50, max: 150 },
        { label: '$150 - $300', min: 150, max: 300 },
        { label: '$300 - $500', min: 300, max: 500 },
        { label: 'Over $500', min: 500, max: null },
    ]
};

// Get product by ID (supports both _id and id)
function getProductById(id) {
    const pid = String(id);
    return products.find(p => String(p._id || p.id) === pid) || null;
}

// Get featured products (featured first, then first 8)
function getFeaturedProducts() {
    const featured = products.filter(p => p.featured);
    if (featured.length >= 8) return featured.slice(0, 8);
    const rest = products.filter(p => !p.featured);
    return [...featured, ...rest].slice(0, 8);
}
