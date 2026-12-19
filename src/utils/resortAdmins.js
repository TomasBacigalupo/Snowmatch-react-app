export function getResortAdminDisplayName(row) {
  const name = [row?.name, row?.lastname].filter(Boolean).join(' ').trim();
  return name || row?.email || '—';
}

export function defaultResortAdminResort(row, fallback = 'CERRO_BAYO') {
  const resort = typeof row?.managedResort === 'string' ? row.managedResort.trim() : '';
  return resort || fallback;
}

export function resortAdminErrorMessage(error) {
  if (!error) return '';
  if (typeof error === 'string') return error;
  if (typeof error?.message === 'string' && error.message) return error.message;
  return String(error);
}
