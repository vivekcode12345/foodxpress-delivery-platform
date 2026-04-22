const user = requireLogin();

document.getElementById('logoutBtn').addEventListener('click', logout);

document.getElementById('clearCartBtn').addEventListener('click', () => {
  saveCart([]);
  renderCart();
});

document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);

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
      <h2>${item.item_name}</h2>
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

  const payload = {
    customer_id: user.customer_id,
    restaurant_id: cart[0].restaurant_id,
    items: cart.map((item) => ({
      item_id: item.item_id,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
  };

  try {
    const orderResponse = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const orderData = await orderResponse.json();
    if (!orderResponse.ok) {
      showMessage('msg', orderData.message || 'Failed to place order', 'error');
      return;
    }

    const paymentResponse = await fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: orderData.order_id,
        payment_method: paymentMethod,
        payment_status: 'Completed',
      }),
    });

    const paymentData = await paymentResponse.json();
    if (!paymentResponse.ok) {
      showMessage('msg', paymentData.message || 'Order placed, but payment failed', 'error');
      return;
    }

    saveCart([]);
    showMessage('msg', 'Order placed successfully', 'success');
    renderCart();
    window.location.href = '/pages/orders.html';
  } catch (error) {
    showMessage('msg', 'Server error while placing order', 'error');
  }
}

renderCart();
