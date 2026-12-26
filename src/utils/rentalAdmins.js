export function rentalAdminHomePath() {
  return '/dashboard/rental/mostrador';
}

export function isRentalAdminPath(pathname) {
  return pathname === '/dashboard/rental' || pathname.startsWith('/dashboard/rental/');
}

export function getRentalAdminDisplayName(row) {
  const name = [row?.name, row?.lastname].filter(Boolean).join(' ').trim();
  return name || row?.email || '—';
}

export function rentalAdminProviderLabel(providers, providerId) {
  const match = (providers || []).find((row) => String(row.id) === String(providerId));
  return match?.name || (providerId ? String(providerId) : '—');
}

export function defaultRentalAdminProviderId(row, fallback = '') {
  const providerId =
    typeof row?.managedRentalProviderId === 'string' ? row.managedRentalProviderId.trim() : '';
  return providerId || fallback;
}

export function rentalAdminErrorMessage(error) {
  if (!error) return '';
  if (typeof error === 'string') return error;
  if (typeof error?.message === 'string' && error.message) return error.message;
  return String(error);
}
