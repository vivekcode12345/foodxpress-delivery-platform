const user = requireLogin();

document.getElementById('logoutBtn').addEventListener('click', logout);
document.getElementById('addMenuItemForm').addEventListener('submit', addMenuItem);

const params = new URLSearchParams(window.location.search);
const restaurantId = params.get('restaurant_id');

if (!restaurantId) {
  showMessage('msg', 'Restaurant ID not found', 'error');
}

function addItemToCart(item) {
  const cart = getCart();

  if (cart.length > 0 && Number(cart[0].restaurant_id) !== Number(item.restaurant_id)) {
    const clearOld = window.confirm('Cart has items from another restaurant. Clear cart and continue?');
    if (!clearOld) return;
    saveCart([]);
  }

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
  showMessage('msg', 'Item added to cart', 'success');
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

    const list = document.getElementById('menuList');
    list.innerHTML = '';

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h2>${item.item_name}</h2>
        <p><strong>Price:</strong> ${formatCurrency(item.price)}</p>
        <button>Add to Cart</button>
      `;

      card.querySelector('button').addEventListener('click', () => addItemToCart(item));
      list.appendChild(card);
    });

    if (items.length === 0) {
      list.innerHTML = '<p class="small-text">No menu items found. Add one using admin form above.</p>';
    }
  } catch (error) {
    showMessage('msg', 'Server error while loading menu', 'error');
  }
}

async function addMenuItem(event) {
  event.preventDefault();

  if (!restaurantId) {
    showMessage('adminMenuMsg', 'Restaurant ID missing in URL', 'error');
    return;
  }

  const payload = {
    restaurant_id: Number(restaurantId),
    item_name: document.getElementById('itemName').value.trim(),
    price: Number(document.getElementById('itemPrice').value),
  };

  try {
    const response = await fetch(`${API_BASE}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('adminMenuMsg', data.message || 'Failed to add menu item', 'error');
      return;
    }

    showMessage('adminMenuMsg', 'Menu item added successfully', 'success');
    document.getElementById('addMenuItemForm').reset();
    loadMenu();
  } catch (error) {
    showMessage('adminMenuMsg', 'Server error while adding menu item', 'error');
  }
}

loadMenu();
