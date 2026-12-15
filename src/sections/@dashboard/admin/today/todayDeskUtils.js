export function getPaymentStatusColor(paymentStatus) {
  const status = String(paymentStatus || 'PENDING').toUpperCase();
  if (status === 'PENDING') return 'warning';
  if (status === 'UNPAID') return 'error';
  if (status === 'PAID') return 'success';
  if (status.startsWith('PAID_')) return 'info';
  return 'error';
}

export function formatDeskMoney(value, currency = 'ARS') {
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value || 0);
  } catch {
    return `${currency} ${Math.round(value || 0)}`;
  }
}

/** Compact amount for KPI chips: 14K, 99K, 1.2M */
export function formatCompactMoney(value, currency = 'ARS') {
  const amount = Number(value) || 0;
  const abs = Math.abs(amount);
  let compact;
  if (abs >= 1_000_000) {
    compact = `${Number((abs / 1_000_000).toFixed(1))}M`;
  } else if (abs >= 1_000) {
    compact = `${Number((abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1))}K`;
  } else {
    compact = String(Math.round(abs));
  }
  if (amount < 0) compact = `-${compact}`;
  if (currency === 'ARS' || currency === 'USD') {
    return `$ ${compact}`;
  }
  return `${currency} ${compact}`;
}

export function formatPendingTotalsLabel(totals) {
  if (!totals?.length) return null;
  return totals.map((row) => formatCompactMoney(row.amount, row.currency)).join(' · ');
}
