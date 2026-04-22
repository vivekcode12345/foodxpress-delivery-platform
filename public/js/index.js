const user = requireLogin();

document.getElementById('welcome').textContent = user ? `Welcome, ${user.name}` : '';
document.getElementById('logoutBtn').addEventListener('click', logout);
document.getElementById('addRestaurantForm').addEventListener('submit', addRestaurant);

async function loadRestaurants() {
  try {
    const response = await fetch(`${API_BASE}/restaurants`);
    const restaurants = await response.json();

    if (!response.ok) {
      showMessage('msg', 'Failed to load restaurants', 'error');
      return;
    }

    const list = document.getElementById('restaurantList');
    list.innerHTML = '';

    restaurants.forEach((restaurant) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h2>${restaurant.name}</h2>
        <p><strong>Location:</strong> ${restaurant.location}</p>
        <p><strong>Phone:</strong> ${restaurant.phone || 'N/A'}</p>
        <button data-id="${restaurant.restaurant_id}">View Menu</button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        window.location.href = `/pages/menu.html?restaurant_id=${restaurant.restaurant_id}`;
      });

      list.appendChild(card);
    });

    if (restaurants.length === 0) {
      list.innerHTML = '<p class="small-text">No restaurants found. Add one using admin form above.</p>';
    }
  } catch (error) {
    showMessage('msg', 'Server error while loading restaurants', 'error');
  }
}

async function addRestaurant(event) {
  event.preventDefault();

  const payload = {
    name: document.getElementById('restaurantName').value.trim(),
    location: document.getElementById('restaurantLocation').value.trim(),
    phone: document.getElementById('restaurantPhone').value.trim(),
  };

  try {
    const response = await fetch(`${API_BASE}/restaurants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('adminMsg', data.message || 'Failed to add restaurant', 'error');
      return;
    }

    showMessage('adminMsg', 'Restaurant added successfully', 'success');
    document.getElementById('addRestaurantForm').reset();
    loadRestaurants();
  } catch (error) {
    showMessage('adminMsg', 'Server error while adding restaurant', 'error');
  }
}

loadRestaurants();
