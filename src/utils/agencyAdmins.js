export function getAgencyAdminDisplayName(row) {
  const name = [row?.name, row?.lastname].filter(Boolean).join(' ').trim();
  return name || row?.email || '—';
}

export function agencyAdminErrorMessage(error) {
  if (!error) return '';
  if (typeof error === 'string') return error;
  if (typeof error?.message === 'string' && error.message) return error.message;
  return String(error);
}

export function agencyAdminHomePath(user) {
  const id = Number(user?.managedAgencyId);
  if (!Number.isFinite(id) || id <= 0) return '/access-denied';
  return `/dashboard/admin/agencies/${id}`;
}

export function isAgencyAdminPath(pathname, user) {
  const home = agencyAdminHomePath(user);
  if (home === '/access-denied') return false;
  return pathname === home || pathname === `${home}/`;
}
