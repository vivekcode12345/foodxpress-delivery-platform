document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('msg', data.message || 'Login failed', 'error');
      return;
    }

    saveAuthToken(data.token);
    saveCurrentUser(data.customer);
    showMessage('msg', 'Login successful. Redirecting...', 'success');
    window.location.href = '/pages/index.html';
  } catch (error) {
    showMessage('msg', 'Server error while logging in', 'error');
  }
});
