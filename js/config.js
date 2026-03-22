// API configuration - connects frontend to backend
// Use http://localhost:5000 when: file://, different port, or different host
(function() {
    if (typeof window.API_BASE !== 'undefined') return;
    const isSameOrigin = (window.location.port === '5000' || window.location.port === 5000) && 
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
        window.location.protocol === 'http:';
    window.API_BASE = (window.location.protocol === 'file:' || !isSameOrigin) ? 'http://localhost:5000' : '';
})();
