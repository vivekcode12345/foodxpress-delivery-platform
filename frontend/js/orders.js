const user = requireLogin();

if (user) {
  applyTopbarRoleContext(user);

  document.getElementById('logoutBtn').addEventListener('click', logout);
  loadOrderHistory();
}

async function loadOrderHistory() {
  try {
    const response = await fetch(`${API_BASE}/orders/history/me`, {
      headers: getAuthHeaders(),
    });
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

      const itemsHtml = (order.items || [])
        .map((item) => `<li>${item.item_name} x ${item.quantity} - ${formatCurrency(item.subtotal)}</li>`)
        .join('');

      // Status progress timeline
      const statuses = ['Placed', 'Approved', 'Preparing', 'Out for Delivery', 'Delivered'];
      const currentStatusIndex = statuses.indexOf(order.status);
      
      const progressHtml = statuses.map((status, index) => {
        const isCompleted = index < currentStatusIndex;
        const isCurrent = index === currentStatusIndex;
        const isUpcoming = index > currentStatusIndex;
        let className = 'progress-step';
        if (isCompleted) className += ' completed';
        if (isCurrent) className += ' current';
        if (isUpcoming) className += ' upcoming';
        
        return `
          <div class="${className}">
            <div class="step-circle">${index + 1}</div>
            <div class="step-label">${status}</div>
          </div>
        `;
      }).join('');

      card.innerHTML = `
        <h2>Order #${order.order_id}</h2>
        <p><strong>Restaurant:</strong> ${order.restaurant_name}</p>
        <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>
        <p><strong>Total:</strong> ${formatCurrency(order.total_amount)}</p>
        
        <div class="order-status-panel">
          <p class="order-status-title">Delivery Status:</p>
          <div class="status-timeline">
            ${progressHtml}
          </div>
        </div>
        
        <p><strong>Current Status:</strong> <span class="status-pill status-${String(order.status).toLowerCase().replace(/\s+/g, '-')}">${order.status}</span></p>
        <p><strong>Items:</strong></p>
        <ul class="order-items">${itemsHtml || '<li>No items available</li>'}</ul>
      `;
      list.appendChild(card);
    });
  } catch (error) {
    showMessage('msg', 'Server error while loading order history', 'error');
  }
}
