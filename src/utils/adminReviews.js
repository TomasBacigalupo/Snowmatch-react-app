export function reviewPersonName(person) {
  if (!person) return '—';
  const fullName = [person.name, person.lastname].filter(Boolean).join(' ').trim();
  if (fullName) return fullName;
  if (person.email) return person.email;
  if (person.id != null && person.id !== '') return String(person.id);
  return '—';
}

export function parseAdminRatesStars(raw) {
  if (raw == null || raw === '') return '';
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 5) return '';
  return String(n);
}

export function buildAdminRatesParams({ page = 0, size = 25, q, stars, resort } = {}) {
  const params = {
    page,
    size,
  };
  const query = String(q || '').trim();
  if (query) params.q = query;
  const starsFilter = parseAdminRatesStars(stars);
  if (starsFilter) params.stars = starsFilter;
  if (resort) params.resort = resort;
  return params;
}

export function parseAdminRatesResponse(data, headers) {
  const reviews = Array.isArray(data?.reviews) ? data.reviews : [];
  const totalCount =
    data?.totalCount != null ? Number(data.totalCount) : Number(headers?.['x-total-count'] || 0);
  return {
    reviews,
    totalCount: Number.isFinite(totalCount) ? totalCount : reviews.length,
  };
}

export function formatReviewBookingId(bookingId) {
  if (bookingId == null || bookingId === '' || Number(bookingId) === 0) return '—';
  return String(bookingId);
}
