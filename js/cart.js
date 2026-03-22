// Shopping Cart functionality
const CART_KEY = 'somdecor_cart';

function getCart() {
    try {
        const cart = localStorage.getItem(CART_KEY);
        return cart ? JSON.parse(cart) : [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function addToCart(productId, quantity = 1) {
    const cart = getCart();
    const pid = String(productId);
    const existing = cart.find(item => String(item.id) === pid);
    
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ id: pid, quantity });
    }
    saveCart(cart);
    return cart;
}

function removeFromCart(productId) {
    const pid = String(productId);
    let cart = getCart().filter(item => String(item.id) !== pid);
    saveCart(cart);
    return cart;
}

function updateCartQuantity(productId, quantity) {
    const cart = getCart();
    const pid = String(productId);
    const item = cart.find(i => String(i.id) === pid);
    if (item) {
        if (quantity <= 0) {
            return removeFromCart(productId);
        }
        item.quantity = quantity;
    }
    saveCart(cart);
    return cart;
}

function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartCount() {
    const count = getCartCount();
    const elements = document.querySelectorAll('#cart-count');
    elements.forEach(el => {
        el.textContent = count;
        el.classList.toggle('hidden', count === 0);
    });
}

function getCartWithProducts() {
    const cart = getCart();
    return cart.map(item => {
        const product = getProductById(String(item.id));
        return product ? {
            ...product,
            quantity: item.quantity,
            subtotal: (product.price * item.quantity).toFixed(2)
        } : null;
    }).filter(Boolean);
}

function clearCart() {
    saveCart([]);
}
