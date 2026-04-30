const API_BASE = '/api';
const AUTH_TOKEN_STORAGE_KEY = 'authToken';

function readStoredJson(key, fallbackValue) {
  const rawValue = localStorage.getItem(key);

  if (!rawValue) {
    return fallbackValue;
  }

  try {
    return JSON.parse(rawValue);
  } catch (error) {
    localStorage.removeItem(key);
    return fallbackValue;
  }
}

function getCurrentUser() {
  return readStoredJson('currentUser', null);
}

function getAuthToken() {
  return String(localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '').trim();
}

function saveAuthToken(token) {
  if (!token) {
    return;
  }
  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, String(token));
}

function normalizeRole(roleValue) {
  const role = String(roleValue || '').trim().toLowerCase();
  return role === 'admin' ? 'admin' : 'user';
}

function isAdminUser(user = getCurrentUser()) {
  return !!user && normalizeRole(user.role) === 'admin';
}

function getAuthHeaders(includeJsonContentType = false) {
  const headers = {};
  const token = getAuthToken();

  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function saveCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  window.location.href = '/pages/login.html';
}

function requireLogin() {
  const user = getCurrentUser();
  const token = getAuthToken();
  if (!user || !token) {
    localStorage.removeItem('currentUser');
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    window.location.href = '/pages/login.html';
    return null;
  }
  return user;
}

function applyTopbarRoleContext(user = getCurrentUser()) {
  const adminView = isAdminUser(user);

  const roleBadge = document.getElementById('roleBadge');
  if (roleBadge) {
    roleBadge.textContent = adminView ? 'Admin Access' : 'User View';
  }

  const welcomeElement = document.getElementById('welcome');
  if (welcomeElement && user?.name) {
    welcomeElement.textContent = `Welcome, ${user.name}`;
  }

  const adminNavLink = document.getElementById('adminNavLink');
  if (adminNavLink) {
    adminNavLink.style.display = adminView ? 'inline-flex' : 'none';
  }

  document.querySelectorAll('[data-user-only="true"]').forEach((node) => {
    node.style.display = adminView ? 'none' : '';
  });
}

function initTopbarBrandHomeLink() {
  const brand = document.querySelector('.topbar-brand');

  if (!brand) {
    return;
  }

  brand.setAttribute('role', 'link');
  brand.setAttribute('tabindex', '0');
  brand.setAttribute('aria-label', 'Go to home page');

  const goHome = () => {
    window.location.href = '/pages/index.html';
  };

  brand.addEventListener('click', goHome);
  brand.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      goHome();
    }
  });
}

initTopbarBrandHomeLink();

function getCart() {
  const cart = readStoredJson('cart', []);
  return Array.isArray(cart) ? cart : [];
}

function saveCart(cart) {
  const validCart = Array.isArray(cart) ? cart : [];
  localStorage.setItem('cart', JSON.stringify(validCart));
}

function updateCartBadgeDisplay() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    const itemCount = getCart().length;
    if (itemCount > 0) {
      badge.textContent = itemCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
}

function showMessage(elementId, message, type = 'info') {
  const el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
    el.classList.remove('success', 'error');

    if (type === 'success') {
      el.classList.add('success');
    }

    if (type === 'error') {
      el.classList.add('error');
    }
  }
}

function formatCurrency(amount) {
  return `Rs. ${Number(amount).toFixed(2)}`;
}

const FOOD_IMAGE_FILES = [
  'Ice_Cream_dessert_02.jpg',
  'images.jpeg',
  'photo-1513104890138-7c749659a591.avif',
  'photo-1534308983496-4fabb1a015ee.avif',
  'photo-1550317138-10000687a72b.avif',
  'photo-1555949258-eb67b1ef0ceb.avif',
  'photo-1573821663912-569905455b1c.avif',
  'photo-1574071318508-1cdbab80d002.avif',
  'photo-1582035619445-9c26d5de240d.avif',
  'photo-1586190848861-99aa4a171e90.avif',
  'photo-1588315029754-2dd089d39a1a.avif',
  'photo-1607013251379-e6eecfffe234.avif',
  'photo-1630851840633-f96999247032.avif',
  'photo-1633945274405-b6c8069047b0.avif',
  'photo-1657225953401-5f95007fc8e0.avif',
  'photo-1680359873864-43e89bf248ac.avif',
  'photo-1742281257707-0c7f7e5ca9c6.avif',
  'premium_photo-1664478291780-0c67f5fb15e6.avif',
  'premium_photo-1667546202654-e7574a20872c.avif',
  'premium_photo-1684534125661-614f59f16f2e.avif',
];

const FOOD_IMAGE_BY_KEYWORD = {
  pizza: 'photo-1513104890138-7c749659a591.avif',
  burger: 'photo-1550317138-10000687a72b.avif',
  biryani: 'photo-1574071318508-1cdbab80d002.avif',
  noodle: 'photo-1607013251379-e6eecfffe234.avif',
  chinese: 'photo-1607013251379-e6eecfffe234.avif',
  spice: 'photo-1657225953401-5f95007fc8e0.avif',
  ice: 'Ice_Cream_dessert_02.jpg',
  dessert: 'Ice_Cream_dessert_02.jpg',
  salad: 'photo-1680359873864-43e89bf248ac.avif',
  paneer: 'photo-1633945274405-b6c8069047b0.avif',
  chicken: 'photo-1555949258-eb67b1ef0ceb.avif',
};

const FOOD_IMAGE_BY_KEYWORD_FALLBACK = {
  noodle: 'photo-1607013251379-e6eecfffe234.avif',
  salad: 'photo-1680359873864-43e89bf248ac.avif',
};

function getCardImage(seed) {
  if (!FOOD_IMAGE_FILES.length) {
    return '';
  }

  const safeSeed = Number(seed) || 0;
  const index = Math.abs(safeSeed) % FOOD_IMAGE_FILES.length;
  return `/images/${FOOD_IMAGE_FILES[index]}`;
}

function getCardImageByName(name, seed) {
  const label = String(name || '').toLowerCase();

  const matchedKey = Object.keys(FOOD_IMAGE_BY_KEYWORD).find((key) => label.includes(key));
  if (matchedKey) {
    return `/images/${FOOD_IMAGE_BY_KEYWORD[matchedKey]}`;
  }

  const matchedFallbackKey = Object.keys(FOOD_IMAGE_BY_KEYWORD_FALLBACK).find((key) => label.includes(key));
  if (matchedFallbackKey) {
    return `/images/${FOOD_IMAGE_BY_KEYWORD_FALLBACK[matchedFallbackKey]}`;
  }

  return getCardImage(seed);
}

function getImageFileOptions() {
  return [...FOOD_IMAGE_FILES];
}

async function uploadImageToServer(file) {
  if (!file) {
    throw new Error('No image file selected');
  }

  if (!String(file.type || '').startsWith('image/')) {
    throw new Error('Please select a valid image file');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image is too large. Maximum size is 5MB');
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`${API_BASE}/upload/image`, {
    method: 'POST',
    headers: {
      Authorization: getAuthHeaders().Authorization || '',
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to upload image');
  }

  return data.imageUrl;
}

function showToast(message, duration = 2500) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('visible');
  }, 10);

  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, duration);
}
