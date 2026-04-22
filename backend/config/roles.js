const DEFAULT_ADMIN_EMAILS = ['admin@foodxpress.com', 'testuser@example.com'];

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function getAdminEmailSet() {
  const configured = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((entry) => normalizeEmail(entry))
    .filter(Boolean);

  const emails = configured.length ? configured : DEFAULT_ADMIN_EMAILS;
  return new Set(emails);
}

function resolveCustomerRole(customer) {
  const explicitRole = String(customer?.role || '').trim().toLowerCase();
  if (explicitRole === 'admin') {
    return 'admin';
  }

  if (explicitRole === 'user') {
    return 'user';
  }

  const email = normalizeEmail(customer?.email);
  return getAdminEmailSet().has(email) ? 'admin' : 'user';
}

module.exports = {
  resolveCustomerRole,
};