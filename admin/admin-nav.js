/**
 * Dynamic admin sidebar - only shows menu items for user's permissions
 * Sub-admins see only what they have access to
 */
(function() {
  const BASE = window.API_BASE || '';
  const API = BASE + '/api';

  const PAGE_PERMISSIONS = {
    'index.html': null,      // Dashboard - everyone
    'products.html': 'products',
    'banners.html': 'banners',
    'testimonials.html': 'testimonials',
    'admins.html': 'admins',
    'orders.html': 'orders'
  };

  async function getAuth() {
    try {
      const res = await fetch(API + '/auth/check', { credentials: 'include' });
      if (!res.ok) return { authenticated: false, permissions: [] };
      return await res.json();
    } catch (e) {
      return { authenticated: false, permissions: [] };
    }
  }

  function getCurrentPage() {
    const path = window.location.pathname;
    const match = path.match(/\/([^/]+\.html)$/);
    if (match) return match[1];
    if (path.endsWith('/admin') || path.endsWith('/admin/')) return 'index.html';
    return 'index.html';
  }

  function buildNav(permissions) {
    const allPerms = ['products', 'banners', 'testimonials', 'admins', 'orders'];
    const isPrimaryAdmin = allPerms.every(p => (permissions || []).includes(p));
    const hasPerm = (p) => p && permissions && permissions.includes(p);
    const current = getCurrentPage();

    const items = [
      { href: 'index.html', perm: '__dashboard__', label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
      { href: 'products.html', perm: 'products', label: 'Products', icon: 'M20 7l-8 4-8-4m0 0l8-4 8 4m0 6l-8 4-8-4m0 0l8-4 8 4' },
      { href: 'banners.html', perm: 'banners', label: 'Promo Banners', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
      { href: 'testimonials.html', perm: 'testimonials', label: 'Testimonials', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
      { href: 'admins.html', perm: 'admins', label: 'Admin Users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
      { href: 'orders.html', perm: 'orders', label: 'Orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' }
    ];

    const showItem = (i) => {
      if (i.perm === '__dashboard__') return isPrimaryAdmin;
      if (i.perm === 'orders') return hasPerm('orders') || hasPerm('admins');
      return hasPerm(i.perm);
    };
    return items.filter(showItem).map(i => {
      const active = current === i.href || (current === '' && i.href === 'index.html');
      const cls = active ? 'flex items-center gap-3 px-4 py-3 rounded-xl bg-terracotta/30 font-medium' : 'flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-cream/10 transition';
      return `<a href="${i.href}" class="${cls}">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${i.icon}"/></svg>
        ${i.label}
      </a>`;
    }).join('');
  }

  function initMobileMenu() {
    let overlay = document.getElementById('admin-menu-overlay');
    let btn = document.getElementById('admin-menu-toggle');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'admin-menu-overlay';
      overlay.className = 'admin-menu-overlay lg:hidden';
      document.body.insertBefore(overlay, document.body.firstChild);
    }
    if (!btn) {
      const main = document.querySelector('main.flex-1');
      if (main) {
        btn = document.createElement('button');
        btn.id = 'admin-menu-toggle';
        btn.className = 'lg:hidden fixed top-4 left-4 z-30 p-2 rounded-lg bg-walnut text-cream shadow-md';
        btn.setAttribute('aria-label', 'Menu');
        btn.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>';
        main.insertBefore(btn, main.firstChild);
      }
    }
    if (btn) btn.addEventListener('click', () => document.body.classList.toggle('admin-menu-open'));
    if (overlay) overlay.addEventListener('click', () => document.body.classList.remove('admin-menu-open'));
  }

  async function init() {
    const auth = await getAuth();
    if (!auth.authenticated) {
      window.location.href = (BASE || '') + '/admin/login.html';
      return;
    }

    window.ADMIN_PERMISSIONS = auth.permissions || [];

    const nav = document.getElementById('admin-nav');
    if (nav) {
      nav.innerHTML = buildNav(auth.permissions);
    }

    initMobileMenu();

    const current = getCurrentPage();
    const perm = PAGE_PERMISSIONS[current];
    const perms = auth.permissions || [];
    const getFirstPage = () => ['products.html', 'banners.html', 'testimonials.html', 'admins.html', 'orders.html'].find(f => perms.includes(PAGE_PERMISSIONS[f])) || 'products.html';
    if (perm === null && !['products','banners','testimonials','admins','orders'].every(p => perms.includes(p))) {
      window.location.href = (BASE || '') + '/admin/' + getFirstPage();
    } else if (perm && !perms.includes(perm)) {
      window.location.href = (BASE || '') + '/admin/' + getFirstPage();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
