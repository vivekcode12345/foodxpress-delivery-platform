const API_BASE = '/api';

function getCurrentUser() {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user) : null;
}

function saveCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = '/pages/login.html';
}

function requireLogin() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = '/pages/login.html';
    return null;
  }
  return user;
}

function getCart() {
  const cart = localStorage.getItem('cart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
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
