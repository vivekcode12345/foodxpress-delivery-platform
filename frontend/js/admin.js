const user = requireLogin();

if (user) {
  applyTopbarRoleContext(user);
  document.getElementById('logoutBtn').addEventListener('click', logout);

  if (!isAdminUser(user)) {
    showMessage('msg', 'Admin access required', 'error');
    setTimeout(() => {
      window.location.href = '/pages/index.html';
    }, 1200);
  } else {
    loadAdminOrders();
  }
}

async function loadAdminOrders() {
  try {
    const response = await fetch(`${API_BASE}/orders/admin/all`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage('msg', data.message || 'Failed to load admin orders', 'error');
      return;
    }

    renderAdminOrders(data);
  } catch (error) {
    showMessage('msg', 'Server error while loading admin orders', 'error');
  }
}

function renderAdminOrders(orders) {
  const container = document.getElementById('adminOrdersList');
  container.innerHTML = '';

  if (!Array.isArray(orders) || orders.length === 0) {
    container.innerHTML = '<p class="small-text">No orders found.</p>';
    return;
  }

  orders.forEach((order) => {
    const card = document.createElement('div');
    card.className = 'card';

    const itemsHtml = (order.items || [])
      .map((item) => `<li>${item.item_name} x ${item.quantity} - ${formatCurrency(item.subtotal)}</li>`)
      .join('');

    const normalizeStatus = (value) => {
      const key = String(value || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
      const statusMap = {
        placed: 'Placed',
        approved: 'Approved',
        preparing: 'Preparing',
        'out for delivery': 'Out for Delivery',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
      };
      return statusMap[key] || 'Placed';
    };

    const currentStatus = normalizeStatus(order.status);

    const statusOptionsByCurrent = {
      Placed: ['Approved', 'Cancelled'],
      Approved: ['Preparing', 'Cancelled'],
      Preparing: ['Out for Delivery', 'Cancelled'],
      'Out for Delivery': ['Delivered'],
      Delivered: [],
      Cancelled: [],
    };

    const allowedStatuses = statusOptionsByCurrent[currentStatus] || [];
    const canUpdateStatus = allowedStatuses.length > 0;

    const statusSelectHtml = canUpdateStatus
      ? `
        <select data-status-select>
          ${allowedStatuses.map((status) => `<option value="${status}">${status}</option>`).join('')}
        </select>
        <button type="button" data-action="update-status">Update Status</button>
      `
      : `<p class="small-text">Order complete</p>`;

    card.innerHTML = `
      <h2>Order #${order.order_id}</h2>
      <p><strong>User:</strong> ${order.customer_name} (${order.customer_email})</p>
      <p><strong>Phone:</strong> ${order.customer_phone || 'N/A'}</p>
      <p><strong>Address:</strong> ${order.customer_address || 'N/A'}</p>
      <p><strong>Restaurant:</strong> ${order.restaurant_name}</p>
      <p><strong>Total:</strong> ${formatCurrency(order.total_amount)}</p>
      <p><strong>Payment:</strong> ${order.payment_method || 'N/A'} (${order.payment_status || 'Pending'})</p>
      <p><strong>Status:</strong> <span class="status-pill status-${String(currentStatus).toLowerCase().replace(/\s+/g, '-')}">${currentStatus}</span></p>
      <p><strong>Ordered Items:</strong></p>
      <ul class="order-items">${itemsHtml || '<li>No items available</li>'}</ul>
      <div class="row action-row">
        ${statusSelectHtml}
        ${currentStatus !== 'Delivered' && currentStatus !== 'Cancelled' ? '<button type="button" class="secondary" data-action="cancel">✕ Cancel</button>' : ''}
      </div>
    `;

    const updateStatusBtn = card.querySelector('[data-action="update-status"]');
    const cancelBtn = card.querySelector('[data-action="cancel"]');
    const statusSelect = card.querySelector('[data-status-select]');

    if (updateStatusBtn && statusSelect) {
      updateStatusBtn.addEventListener('click', () => {
        updateOrderStatus(order.order_id, statusSelect.value);
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => updateOrderStatus(order.order_id, 'Cancelled'));
    }

    container.appendChild(card);
  });
}

async function updateOrderStatus(orderId, status) {
  try {
    const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify({ status }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('msg', data.message || 'Failed to update order status', 'error');
      return;
    }

    showMessage('msg', data.message || 'Order status updated', 'success');
    loadAdminOrders();
  } catch (error) {
    showMessage('msg', 'Server error while updating order status', 'error');
  }
}
