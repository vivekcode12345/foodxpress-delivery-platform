const user = requireLogin();

document.getElementById('logoutBtn').addEventListener('click', logout);

async function loadOrderHistory() {
  try {
    const response = await fetch(`${API_BASE}/orders/history/${user.customer_id}`);
    const orders = await response.json();

    if (!response.ok) {
      showMessage('msg', orders.message || 'Failed to load order history', 'error');
      return;
    }

    const list = document.getElementById('ordersList');
    list.innerHTML = '';

    if (orders.length === 0) {
      list.innerHTML = '<p class="small-text">No orders found yet.</p>';
      return;
    }

    orders.forEach((order) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h2>Order #${order.order_id}</h2>
        <p><strong>Restaurant:</strong> ${order.restaurant_name}</p>
        <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>
        <p><strong>Total:</strong> ${formatCurrency(order.total_amount)}</p>
        <p><strong>Status:</strong> ${order.status}</p>
      `;
      list.appendChild(card);
    });
  } catch (error) {
    showMessage('msg', 'Server error while loading order history', 'error');
  }
}

loadOrderHistory();
