const user = requireLogin();
let allRestaurants = [];
let selectedCategory = 'all';

let minPriceFilter = 0;
let maxPriceFilter = 10000;

if (user) {
  applyTopbarRoleContext(user);
  document.getElementById('logoutBtn').addEventListener('click', logout);
  const adminPanel = document.getElementById('adminRestaurantPanel');
  const addRestaurantForm = document.getElementById('addRestaurantForm');

  if (isAdminUser(user)) {
    addRestaurantForm.addEventListener('submit', addRestaurant);
  } else if (adminPanel) {
    adminPanel.style.display = 'none';
  }

  document.querySelectorAll('input[name="category"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
      selectedCategory = event.target.value;
      renderRestaurants();
    });
  });

  const minPriceInput = document.getElementById('minPriceInput');
  const maxPriceInput = document.getElementById('maxPriceInput');
  const applyPriceFilterBtn = document.getElementById('applyRestaurantPriceFilterBtn');
  
  // Update cart badge on page load
  updateCartBadgeDisplay();
  
  if (minPriceInput) {
    minPriceInput.addEventListener('change', () => {
      minPriceFilter = Number(minPriceInput.value) || 0;
      renderRestaurants();
    });
  }


  if (applyPriceFilterBtn) {
    applyPriceFilterBtn.addEventListener('click', () => {
      renderRestaurants();
    });
  }
  if (maxPriceInput) {
    maxPriceInput.addEventListener('change', () => {
      maxPriceFilter = Number(maxPriceInput.value) || 10000;
      renderRestaurants();
    });
  }

  loadRestaurants();
}

async function loadRestaurants() {
  try {
    const response = await fetch(`${API_BASE}/restaurants`);
    const restaurants = await response.json();

    if (!response.ok) {
      showMessage('msg', 'Failed to load restaurants', 'error');
      return;
    }

    allRestaurants = restaurants;
    renderRestaurants();
  } catch (error) {
    showMessage('msg', 'Server error while loading restaurants', 'error');
  }
}

function getRestaurantCategory(restaurantName) {
  const name = String(restaurantName || '').toLowerCase();

  if (name.includes('pizza')) return 'pizza';
  if (name.includes('burger')) return 'burger';
  if (name.includes('noodle') || name.includes('chinese')) return 'chinese';
  if (name.includes('spice') || name.includes('indian') || name.includes('biryani') || name.includes('paneer') || name.includes('chicken')) return 'biryani';
  return 'all';
}

function getRestaurantAveragePrice(restaurantId) {
  return 200 + (restaurantId % 5) * 50;
}

function renderRestaurants() {
  const list = document.getElementById('restaurantList');
  list.innerHTML = '';
  const adminView = isAdminUser(user);

  const filtered = allRestaurants.filter((restaurant) => {
    const categoryMatch = selectedCategory === 'all' || getRestaurantCategory(restaurant.name) === selectedCategory;
    const avgPrice = getRestaurantAveragePrice(restaurant.restaurant_id);
    const priceMatch = avgPrice >= minPriceFilter && avgPrice <= maxPriceFilter;
    return categoryMatch && priceMatch;
  });

  filtered.forEach((restaurant) => {
    const foodEmojis = ['🍔', '🍕', '🍜', '🍱', '🌮', '🍛'];
    const emoji = foodEmojis[restaurant.restaurant_id % foodEmojis.length];
    const storedImageUrl = localStorage.getItem(`restaurantImageUrl-${restaurant.restaurant_id}`);
    const imageSrc = storedImageUrl || getCardImageByName(restaurant.name, restaurant.restaurant_id);
    const canEditImage = adminView;
    const editFormId = `restaurant-edit-${restaurant.restaurant_id}`;

    const card = document.createElement('div');
    card.className = 'card food-card';
    card.innerHTML = `
      <img class="food-thumb" src="${imageSrc}" alt="${restaurant.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div class="food-fallback" style="display:none;">${emoji}</div>
      <h2>${restaurant.name}</h2>
      <p><strong>📍 Location:</strong> ${restaurant.location}</p>
      <p><strong>📞 Phone:</strong> ${restaurant.phone || 'N/A'}</p>
      ${canEditImage ? `
        <form class="admin-inline-edit is-hidden" id="${editFormId}">
          <label>Restaurant Name</label>
          <input type="text" data-field="name" value="${restaurant.name}" />
          <label>Location</label>
          <input type="text" data-field="location" value="${restaurant.location}" />
          <label>Phone</label>
          <input type="text" data-field="phone" value="${restaurant.phone || ''}" />
          <label>Image</label>
          <input type="file" data-field="image" accept="image/*" />
          <button type="submit">Save</button>
          <button type="button" class="danger" data-delete-restaurant="${restaurant.restaurant_id}">Delete Restaurant</button>
        </form>
        <button type="button" class="secondary" data-toggle-edit="${restaurant.restaurant_id}">Edit Details</button>
      ` : ''}
      <button type="button" data-view-menu="${restaurant.restaurant_id}">👁️ View Menu</button>
    `;

    if (canEditImage) {
      const editForm = card.querySelector(`#${editFormId}`);
      const toggleEditButton = card.querySelector(`[data-toggle-edit="${restaurant.restaurant_id}"]`);
      const deleteButton = card.querySelector(`[data-delete-restaurant="${restaurant.restaurant_id}"]`);

      toggleEditButton.addEventListener('click', () => {
        const isHidden = editForm.classList.contains('is-hidden');
        editForm.classList.toggle('is-hidden', !isHidden);
        toggleEditButton.textContent = isHidden ? 'Close Details' : 'Edit Details';
      });

      editForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const nameInput = editForm.querySelector('[data-field="name"]');
        const locationInput = editForm.querySelector('[data-field="location"]');
        const phoneInput = editForm.querySelector('[data-field="phone"]');
        const imageInput = editForm.querySelector('[data-field="image"]');
        const imageFile = imageInput && imageInput.files ? imageInput.files[0] : null;

        try {
          const response = await fetch(`${API_BASE}/restaurants/${restaurant.restaurant_id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(true),
            body: JSON.stringify({
              name: nameInput.value.trim(),
              location: locationInput.value.trim(),
              phone: phoneInput.value.trim(),
            }),
          });

          const data = await response.json();
          if (!response.ok) {
            showMessage('adminMsg', data.message || 'Failed to update restaurant', 'error');
            return;
          }

          if (imageFile) {
            try {
              const imageUrl = await uploadImageToServer(imageFile);
              // Store image URL in a mapping (you can optionally save to backend later)
              const mappings = {};
              mappings[String(restaurant.restaurant_id)] = imageUrl;
              localStorage.setItem(`restaurantImageUrl-${restaurant.restaurant_id}`, imageUrl);
            } catch (error) {
              showMessage('adminMsg', error.message || 'Restaurant updated, but image upload failed', 'error');
              loadRestaurants();
              return;
            }
          }

          showMessage('adminMsg', data.message || 'Restaurant updated successfully', 'success');
          editForm.classList.add('is-hidden');
          toggleEditButton.textContent = 'Edit Details';
          loadRestaurants();
        } catch (error) {
          showMessage('adminMsg', 'Server error while updating restaurant', 'error');
        }
      });

      deleteButton.addEventListener('click', async () => {
        const confirmed = window.confirm(`Delete restaurant \"${restaurant.name}\" and all its menu items?`);
        if (!confirmed) {
          return;
        }

        try {
          const response = await fetch(`${API_BASE}/restaurants/${restaurant.restaurant_id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          });

          const data = await response.json();
          if (!response.ok) {
            showMessage('adminMsg', data.message || 'Failed to delete restaurant', 'error');
            return;
          }

          editForm.classList.add('is-hidden');
          toggleEditButton.textContent = 'Edit Details';
          showToast('Deleted successfully');
          setTimeout(() => {
            loadRestaurants();
          }, 500);
        } catch (error) {
          showMessage('adminMsg', 'Server error while deleting restaurant', 'error');
        }
      });
    }

    card.querySelector(`[data-view-menu="${restaurant.restaurant_id}"]`).addEventListener('click', () => {
      window.location.href = `/pages/menu.html?restaurant_id=${restaurant.restaurant_id}`;
    });

    list.appendChild(card);
  });

  if (filtered.length === 0) {
    list.innerHTML = '<p class="small-text">No restaurants found for selected category.</p>';
  }

  showMessage('msg', `Showing ${filtered.length} of ${allRestaurants.length} restaurant(s)`, 'success');
}

async function addRestaurant(event) {
  event.preventDefault();

  if (!isAdminUser(user)) {
    showMessage('adminMsg', 'Only admin can add restaurants', 'error');
    return;
  }

  const imageInput = document.getElementById('restaurantImage');
  const imageFile = imageInput && imageInput.files ? imageInput.files[0] : null;

  const payload = {
    name: document.getElementById('restaurantName').value.trim(),
    location: document.getElementById('restaurantLocation').value.trim(),
    phone: document.getElementById('restaurantPhone').value.trim(),
  };

  try {
    const response = await fetch(`${API_BASE}/restaurants`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('adminMsg', data.message || 'Failed to add restaurant', 'error');
      return;
    }

    if (imageFile) {
      try {
        const imageUrl = await uploadImageToServer(imageFile);
        localStorage.setItem(`restaurantImageUrl-${data.restaurant_id}`, imageUrl);
      } catch (error) {
        showMessage('adminMsg', error.message || 'Restaurant added, but image upload failed.', 'error');
        document.getElementById('addRestaurantForm').reset();
        loadRestaurants();
        return;
      }
    }

    showMessage('adminMsg', imageFile ? 'Restaurant and image added successfully' : 'Restaurant added successfully', 'success');
    document.getElementById('addRestaurantForm').reset();
    loadRestaurants();
  } catch (error) {
    showMessage('adminMsg', 'Server error while adding restaurant', 'error');
  }
}
