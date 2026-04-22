const user = requireLogin();

if (user) {
  applyTopbarRoleContext(user);

  if (isAdminUser(user)) {
    showMessage('msg', 'Cart is only for customer accounts', 'error');
    setTimeout(() => {
      window.location.href = '/pages/admin.html';
    }, 1000);
  } else {
    document.getElementById('logoutBtn').addEventListener('click', logout);

    document.getElementById('clearCartBtn').addEventListener('click', () => {
      saveCart([]);
      updateCartBadgeDisplay();
      renderCart();
      showMessage('msg', 'Cart cleared successfully', 'success');
    });

    document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);
    updateCartBadgeDisplay();
    renderCart();
  }
}

function updateQuantity(itemId, delta) {
  const cart = getCart();
  const target = cart.find((item) => item.item_id === itemId);

  if (!target) return;

  target.quantity += delta;

  if (target.quantity <= 0) {
    const filtered = cart.filter((item) => item.item_id !== itemId);
    saveCart(filtered);
  } else {
    target.subtotal = target.quantity * Number(target.price);
    saveCart(cart);
  }

  updateCartBadgeDisplay();
  renderCart();
}

function renderCart() {
  const cart = getCart();
  const list = document.getElementById('cartList');
  const totalEl = document.getElementById('cartTotal');

  list.innerHTML = '';

  if (cart.length === 0) {
    list.innerHTML = '<p class="small-text">Your cart is empty.</p>';
    totalEl.textContent = 'Total: Rs. 0.00';
    return;
  }

  cart.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h2>${item.item_name || 'Unknown Item'}</h2>
      <p>Price: Rs. ${Number(item.price).toFixed(2)}</p>
      <p>Quantity: ${item.quantity}</p>
      <p>Subtotal: Rs. ${Number(item.subtotal).toFixed(2)}</p>
      <div class="row">
        <button class="secondary" data-action="dec">-</button>
        <button data-action="inc">+</button>
      </div>
    `;

    card.querySelector('[data-action="dec"]').addEventListener('click', () => updateQuantity(item.item_id, -1));
    card.querySelector('[data-action="inc"]').addEventListener('click', () => updateQuantity(item.item_id, 1));

    list.appendChild(card);
  });

  const total = cart.reduce((sum, item) => sum + Number(item.subtotal), 0);
  totalEl.textContent = `Total: Rs. ${total.toFixed(2)}`;
}

async function placeOrder() {
  const cart = getCart();
  const paymentMethod = document.getElementById('paymentMethod').value;

  if (cart.length === 0) {
    showMessage('msg', 'Cart is empty', 'error');
    return;
  }

  // Group items by restaurant for multi-restaurant orders
  const ordersByRestaurant = {};
  cart.forEach((item) => {
    const restId = String(item.restaurant_id);
    if (!ordersByRestaurant[restId]) {
      ordersByRestaurant[restId] = [];
    }
    ordersByRestaurant[restId].push({
      item_id: item.item_id,
      quantity: item.quantity,
      subtotal: item.subtotal,
    });
  });

  try {
    const orderIds = [];
    
    // Create orders for each restaurant
    for (const restaurantId of Object.keys(ordersByRestaurant)) {
      const payload = {
        restaurant_id: Number(restaurantId),
        items: ordersByRestaurant[restaurantId],
      };

      const orderResponse = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) {
        showMessage('msg', orderData.message || 'Failed to place order', 'error');
        return;
      }

      orderIds.push(orderData.order_id);
    }

    // Process payment for all orders
    const totalAmount = cart.reduce((sum, item) => sum + Number(item.subtotal), 0);
    
    const paymentResponse = await fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        order_id: orderIds[0],
        order_ids: orderIds,
        payment_method: paymentMethod,
        payment_status: 'Completed',
        total_amount: totalAmount,
      }),
    });

    const paymentData = await paymentResponse.json();
    if (!paymentResponse.ok) {
      showMessage('msg', paymentData.message || 'Orders placed, but payment failed', 'error');
      return;
    }

    saveCart([]);
    updateCartBadgeDisplay();
    showMessage('msg', `${orderIds.length} order(s) placed successfully`, 'success');
    renderCart();
    setTimeout(() => {
      window.location.href = '/pages/orders.html';
    }, 1500);
  } catch (error) {
    showMessage('msg', 'Server error while placing order', 'error');
  }
}
