const user = requireLogin();
let allMenuItems = [];
let selectedMenuCategory = 'all';
let minMenuPriceFilter = 0;
let maxMenuPriceFilter = 10000;

if (user) {
  applyTopbarRoleContext(user);
  document.getElementById('logoutBtn').addEventListener('click', logout);
  const adminPanel = document.getElementById('adminMenuPanel');
  const addMenuItemForm = document.getElementById('addMenuItemForm');

  if (isAdminUser(user)) {
    addMenuItemForm.addEventListener('submit', addMenuItem);
  } else if (adminPanel) {
    adminPanel.style.display = 'none';
  }

  document.querySelectorAll('input[name="menuCategory"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
      selectedMenuCategory = event.target.value;
      renderMenuItems();
    });
  });

  const minPriceInput = document.getElementById('minMenuPriceInput');
  const maxPriceInput = document.getElementById('maxMenuPriceInput');
  const applyPriceFilterBtn = document.getElementById('applyMenuPriceFilterBtn');

  if (minPriceInput) {
    minPriceInput.addEventListener('input', (event) => {
      const value = Number(event.target.value);
      minMenuPriceFilter = Number.isFinite(value) && value >= 0 ? value : 0;
      renderMenuItems();
    });
  }

  if (maxPriceInput) {
    maxPriceInput.addEventListener('input', (event) => {
      const value = Number(event.target.value);
      maxMenuPriceFilter = Number.isFinite(value) && value >= 0 ? value : 10000;
      renderMenuItems();
    });
  }

  if (applyPriceFilterBtn) {
    applyPriceFilterBtn.addEventListener('click', () => {
      renderMenuItems();
    });
  }

  // Update cart badge on page load
  updateCartBadgeDisplay();
}

const params = new URLSearchParams(window.location.search);
const restaurantId = params.get('restaurant_id');

if (!restaurantId) {
  showMessage('msg', 'Restaurant ID not found', 'error');
}

function addItemToCart(item) {
  const updatedCart = getCart();

  const existing = updatedCart.find((cartItem) => cartItem.item_id === item.item_id);

  if (existing) {
    existing.quantity += 1;
    existing.subtotal = existing.quantity * Number(existing.price);
  } else {
    updatedCart.push({
      item_id: item.item_id,
      restaurant_id: item.restaurant_id,
      item_name: item.item_name,
      price: Number(item.price),
      quantity: 1,
      subtotal: Number(item.price),
    });
  }

  saveCart(updatedCart);
  updateCartBadgeDisplay();
  
  // Show success message with option to view cart
  const msgEl = document.getElementById('msg');
  msgEl.innerHTML = `<div style="display: flex; gap: 10px; align-items: center;">
    <span>✓ Item added to cart!</span>
    <a href="/pages/cart.html" style="color: white; text-decoration: underline; font-weight: bold;">View Cart & Checkout</a>
  </div>`;
  msgEl.classList.remove('error');
  msgEl.classList.add('success');
}

async function loadMenu() {
  if (!restaurantId) return;

  try {
    const response = await fetch(`${API_BASE}/menu/${restaurantId}`);
    const items = await response.json();

    if (!response.ok) {
      showMessage('msg', 'Failed to load menu items', 'error');
      return;
    }

    allMenuItems = items;
    renderMenuItems();
  } catch (error) {
    showMessage('msg', 'Server error while loading menu', 'error');
  }
}

function getMenuCategory(itemName) {
  const name = String(itemName || '').toLowerCase();

  if (name.includes('pizza')) return 'pizza';
  if (name.includes('burger')) return 'burger';
  if (name.includes('biryani') || name.includes('paneer') || name.includes('chicken')) return 'biryani';
  if (name.includes('noodle') || name.includes('hakka') || name.includes('schezwan')) return 'noodle';
  if (name.includes('ice') || name.includes('dessert') || name.includes('cake')) return 'dessert';
  return 'all';
}

function renderMenuItems() {
  const list = document.getElementById('menuList');
  list.innerHTML = '';
  const adminView = isAdminUser(user);

  const filtered = allMenuItems.filter((item) => {
    const categoryMatch = selectedMenuCategory === 'all' || getMenuCategory(item.item_name) === selectedMenuCategory;
    const price = Number(item.price) || 0;
    const effectiveMax = maxMenuPriceFilter < minMenuPriceFilter ? minMenuPriceFilter : maxMenuPriceFilter;
    const priceMatch = price >= minMenuPriceFilter && price <= effectiveMax;
    return categoryMatch && priceMatch;
  });

  filtered.forEach((item) => {
    const foodEmojis = ['🍕', '🍔', '🍟', '🌭', '🌮', '🥗', '🍜', '🍝', '🥘', '🍱', '🍛', '🥟'];
    const emoji = foodEmojis[item.item_id % foodEmojis.length];
    const storedImageUrl = localStorage.getItem(`menuItemImageUrl-${item.item_id}`);
    const imageSrc = storedImageUrl || getCardImageByName(item.item_name, item.item_id);
    const canEditImage = adminView;
    const editFormId = `menu-edit-${item.item_id}`;

    const card = document.createElement('div');
    card.className = 'card food-card';
    card.innerHTML = `
      <img class="food-thumb" src="${imageSrc}" alt="${item.item_name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div class="food-fallback" style="display:none;">${emoji}</div>
      <h2 class="food-name">${item.item_name}</h2>
      <p class="food-price">${formatCurrency(item.price)}</p>
      ${canEditImage ? `
        <form class="admin-inline-edit is-hidden" id="${editFormId}">
          <label>Item Name</label>
          <input type="text" data-field="item_name" value="${item.item_name}" />
          <label>Price</label>
          <input type="number" data-field="price" min="1" step="0.01" value="${Number(item.price)}" />
          <label>Image</label>
          <input type="file" data-field="image" accept="image/*" />
          <button type="submit">Save</button>
          <button type="button" class="danger" data-delete-item="${item.item_id}">Delete Item</button>
        </form>
        <button type="button" class="secondary" data-toggle-edit="${item.item_id}">Edit Details</button>
      ` : ''}
      ${!adminView ? `<button type="button" data-add-cart="${item.item_id}">➕ Add to Cart</button>` : ''}
    `;

    if (canEditImage) {
      const editForm = card.querySelector(`#${editFormId}`);
      const toggleEditButton = card.querySelector(`[data-toggle-edit="${item.item_id}"]`);
      const deleteButton = card.querySelector(`[data-delete-item="${item.item_id}"]`);

      toggleEditButton.addEventListener('click', () => {
        const isHidden = editForm.classList.contains('is-hidden');
        editForm.classList.toggle('is-hidden', !isHidden);
        toggleEditButton.textContent = isHidden ? 'Close Details' : 'Edit Details';
      });

      editForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const itemNameInput = editForm.querySelector('[data-field="item_name"]');
        const priceInput = editForm.querySelector('[data-field="price"]');
        const imageInput = editForm.querySelector('[data-field="image"]');
        const imageFile = imageInput && imageInput.files ? imageInput.files[0] : null;

        try {
          const response = await fetch(`${API_BASE}/menu/${item.item_id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(true),
            body: JSON.stringify({
              item_name: itemNameInput.value.trim(),
              price: Number(priceInput.value),
            }),
          });

          const data = await response.json();
          if (!response.ok) {
            showMessage('adminMenuMsg', data.message || 'Failed to update menu item', 'error');
            return;
          }

          if (imageFile) {
            try {
              const imageUrl = await uploadImageToServer(imageFile);
              localStorage.setItem(`menuItemImageUrl-${item.item_id}`, imageUrl);
            } catch (error) {
              showMessage('adminMenuMsg', error.message || 'Menu item updated, but image upload failed', 'error');
              loadMenu();
              return;
            }
          }

          showMessage('adminMenuMsg', data.message || 'Menu item updated successfully', 'success');
          editForm.classList.add('is-hidden');
          toggleEditButton.textContent = 'Edit Details';
          loadMenu();
        } catch (error) {
          showMessage('adminMenuMsg', 'Server error while updating menu item', 'error');
        }
      });

      deleteButton.addEventListener('click', async () => {
        const confirmed = window.confirm(`Delete menu item \"${item.item_name}\"?`);
        if (!confirmed) {
          return;
        }

        try {
          const response = await fetch(`${API_BASE}/menu/${item.item_id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          });

          const data = await response.json();
          if (!response.ok) {
            showMessage('adminMenuMsg', data.message || 'Failed to delete menu item', 'error');
            return;
          }

          editForm.classList.add('is-hidden');
          toggleEditButton.textContent = 'Edit Details';
          showToast('Deleted successfully');
          setTimeout(() => {
            loadMenu();
          }, 500);
        } catch (error) {
          showMessage('adminMenuMsg', 'Server error while deleting menu item', 'error');
        }
      });
    }

    if (!adminView) {
      card.querySelector(`[data-add-cart="${item.item_id}"]`).addEventListener('click', () => addItemToCart(item));
    }
    list.appendChild(card);
  });

  if (filtered.length === 0) {
    list.innerHTML = '<p class="small-text">No menu items found for selected category and price range.</p>';
  }

  showMessage('msg', `Showing ${filtered.length} of ${allMenuItems.length} item(s)`, 'success');
}

async function addMenuItem(event) {
  event.preventDefault();

  if (!isAdminUser(user)) {
    showMessage('adminMenuMsg', 'Only admin can add menu items', 'error');
    return;
  }

  if (!restaurantId) {
    showMessage('adminMenuMsg', 'Restaurant ID missing in URL', 'error');
    return;
  }

  const payload = {
    restaurant_id: Number(restaurantId),
    item_name: document.getElementById('itemName').value.trim(),
    price: Number(document.getElementById('itemPrice').value),
  };
  const imageInput = document.getElementById('itemImage');
  const imageFile = imageInput && imageInput.files ? imageInput.files[0] : null;

  try {
    const response = await fetch(`${API_BASE}/menu`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('adminMenuMsg', data.message || 'Failed to add menu item', 'error');
      return;
    }

    if (imageFile) {
      try {
        const imageUrl = await uploadImageToServer(imageFile);
        localStorage.setItem(`menuItemImageUrl-${data.item_id}`, imageUrl);
      } catch (error) {
        showMessage('adminMenuMsg', error.message || 'Menu item added, but image upload failed.', 'error');
        document.getElementById('addMenuItemForm').reset();
        loadMenu();
        return;
      }
    }

    showMessage('adminMenuMsg', imageFile ? 'Menu item and image added successfully' : 'Menu item added successfully', 'success');
    document.getElementById('addMenuItemForm').reset();
    loadMenu();
  } catch (error) {
    showMessage('adminMenuMsg', 'Server error while adding menu item', 'error');
  }
}

if (user) {
  loadMenu();
}
