export const RENTAL_CATEGORIES = [
  'SKI',
  'SNOWBOARD',
  'BOOTS',
  'SNOWBOARD_BOOTS',
  'POLES',
  'HELMET',
  'GOGGLES',
  'JACKET',
  'PANTS',
  'GLOVES',
  'APRES_SKI_BOOTS',
  'COMBO',
];

export const RENTAL_PAYMENT_METHODS = ['CASH', 'TRANSFER', 'DEBIT_CARD', 'CREDIT_CARD'];

export function rentalDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const start = Date.parse(`${String(startDate).slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${String(endDate).slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 86400000);
}

export function formatMoney(amount, currency = 'ARS') {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: currency === 'CLP' ? 'CLP' : 'ARS',
    maximumFractionDigits: 0,
  }).format(n);
}

export function quoteSummary(quote) {
  if (!quote) {
    return { days: 0, subtotal: 0, discountAmount: 0, total: 0, currency: 'ARS' };
  }
  return {
    days: Number(quote.days) || 0,
    subtotal: Number(quote.subtotal) || 0,
    discountAmount: Number(quote.discountAmount) || 0,
    total: Number(quote.total) || 0,
    currency: quote.currency || 'ARS',
  };
}

export function buildWalkInPayload({
  startDate,
  endDate,
  clientId,
  client,
  lines,
  paymentMethod,
  paymentStatus,
  discountId,
}) {
  const payload = {
    startDate,
    endDate,
    paymentMethod: paymentMethod || null,
    paymentStatus: paymentStatus || 'UNPAID',
    discountId: discountId || null,
    lines: (lines || []).map((line) => ({
      itemId: line.itemId,
      variantId: line.variantId,
      unitsReserved: line.unitsReserved || 1,
      renterFirstName: line.renterFirstName || client?.name,
      renterLastName: line.renterLastName || client?.lastname,
    })),
  };
  if (clientId) payload.clientId = clientId;
  else payload.client = client;
  return payload;
}

export function canConfirmWalkIn({ startDate, endDate, clientId, client, lines }) {
  if (rentalDays(startDate, endDate) < 1) return false;
  if (!clientId && !(client && String(client.name || '').trim())) return false;
  if (!Array.isArray(lines) || lines.length === 0) return false;
  return lines.every((line) => line.itemId && line.variantId);
}

export function shopQuery(providerId) {
  return providerId ? `?providerId=${encodeURIComponent(providerId)}` : '';
}
