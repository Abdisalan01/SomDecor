// API configuration - use same origin when served from backend
const API_BASE = window.location.port === '5000' || window.location.hostname === 'localhost' 
  ? '' 
  : (window.API_BASE || '');

async function apiFetch(endpoint) {
  try {
    const res = await fetch(`${API_BASE}/api${endpoint}`);
    if (!res.ok) throw new Error(res.statusText);
    return res.json();
  } catch (err) {
    console.warn('API fetch failed:', err.message);
    return null;
  }
}
