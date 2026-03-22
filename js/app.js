// Main application JavaScript
document.addEventListener('DOMContentLoaded', async () => {
    updateCartCount();
    initMobileMenu();
    
    // Load products from API/database first
    if (typeof loadProductsFromAPI === 'function') {
        await loadProductsFromAPI();
    }
    
    // Show banner if API unavailable (products from static fallback)
    if (typeof window.productsFromAPI !== 'undefined' && !window.productsFromAPI) {
        let banner = document.getElementById('backend-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'backend-banner';
            banner.className = 'fixed top-0 left-0 right-0 z-[60] bg-amber-500 text-walnut px-4 py-2 text-center text-sm';
            banner.innerHTML = '<strong>Backend not connected.</strong> Products from static data. To use database: <code class="bg-walnut/10 px-1 rounded">cd backend && npm start</code> then open <a href="http://localhost:5000" class="underline font-semibold">http://localhost:5000</a> <button type="button" onclick="this.parentElement.remove()" class="ml-2 text-walnut/80 hover:text-walnut">×</button>';
            document.body.prepend(banner);
        }
    }
    
    // Load featured products on home page
    const featuredContainer = document.getElementById('featured-products');
    if (featuredContainer) {
        const featured = getFeaturedProducts();
        renderProducts(featured, featuredContainer);
    }
});

function getImageUrl(img) {
    if (!img) return '';
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    const base = (typeof window !== 'undefined' && window.API_BASE) || '';
    return base + (img.startsWith('/') ? img : '/' + img);
}
function renderProductCard(product, container = null) {
    const pid = product._id || product.id;
    const imgUrl = getImageUrl(product.image);
    const card = document.createElement('a');
    card.href = `product-detail.html?id=${pid}`;
    card.className = 'group block';
    card.innerHTML = `
        <div class="relative overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-xl transition-all duration-500 aspect-square mb-4">
            <img src="${imgUrl}" alt="${(product.name || '').replace(/"/g, '&quot;')}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23eee%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2212%22%3ENo image%3C/text%3E%3C/svg%3E'">
            <div class="absolute inset-0 bg-walnut/0 group-hover:bg-walnut/5 transition-colors duration-300"></div>
            <button type="button" onclick="event.preventDefault(); addToCartFromCard('${pid}')" class="absolute bottom-4 left-4 right-4 py-3 bg-walnut text-cream font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-charcoal">
                Add to Cart
            </button>
        </div>
        <h3 class="font-display text-lg font-semibold text-walnut group-hover:text-terracotta transition">${product.name}</h3>
        <p class="text-terracotta font-semibold mt-1">$${product.price.toFixed(2)}</p>
    `;
    if (container) {
        container.appendChild(card);
    }
    return card;
}

function renderProducts(productList, container) {
    if (!container) return;
    container.innerHTML = '';
    productList.forEach(product => {
        renderProductCard(product, container);
    });
}

function addToCartFromCard(productId) {
    addToCart(productId);
    showToast('Added to cart!');
}

function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (toggle && menu) {
        toggle.addEventListener('click', () => menu.classList.toggle('hidden'));
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 bg-walnut text-cream rounded-full shadow-lg z-50 animate-fade-in';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}
