document.getElementById('registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    password: document.getElementById('password').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    address: document.getElementById('address').value.trim(),
  };

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('msg', data.message || 'Registration failed', 'error');
      return;
    }

    showMessage('msg', 'Registration successful. Please login.', 'success');
    document.getElementById('registerForm').reset();
  } catch (error) {
    showMessage('msg', 'Server error while registering', 'error');
  }
});
