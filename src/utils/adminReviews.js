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

/** Year-to-date range so off-season months still include the latest ski season. */
export function getDefaultReviewRange(now = new Date()) {
  return [new Date(now.getFullYear(), 0, 1), now];
}

export function parseAdminRatesDate(raw) {
  if (raw == null || raw === '') return '';
  const value = String(raw).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  return value;
}

function parseGroupLessonConfigId(raw) {
  if (raw == null || raw === '') return '';
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return '';
  return String(n);
}

export function buildAdminRatesParams({
  page = 0,
  size = 25,
  q,
  stars,
  resort,
  from,
  to,
  groupLessonConfigId,
} = {}) {
  const params = {
    page,
    size,
  };
  const query = String(q || '').trim();
  if (query) params.q = query;
  const starsFilter = parseAdminRatesStars(stars);
  if (starsFilter) params.stars = starsFilter;
  if (resort) params.resort = resort;
  const fromDate = parseAdminRatesDate(from);
  const toDate = parseAdminRatesDate(to);
  if (fromDate && toDate && toDate >= fromDate) {
    params.from = fromDate;
    params.to = toDate;
  }
  const configId = parseGroupLessonConfigId(groupLessonConfigId);
  if (configId) params.groupLessonConfigId = configId;
  return params;
}

export function buildAdminRatesSummaryParams({ from, to, resort, groupLessonConfigId } = {}) {
  const params = {};
  const fromDate = parseAdminRatesDate(from);
  const toDate = parseAdminRatesDate(to);
  if (fromDate) params.from = fromDate;
  if (toDate) params.to = toDate;
  if (resort) params.resort = resort;
  const configId = parseGroupLessonConfigId(groupLessonConfigId);
  if (configId) params.groupLessonConfigId = configId;
  return params;
}

export function parseAdminRatesSummaryResponse(data) {
  const totalReviews = Number(data?.totalReviews);
  const bookingsWithoutReview = Number(data?.bookingsWithoutReview);
  return {
    totalReviews: Number.isFinite(totalReviews) ? totalReviews : 0,
    bookingsWithoutReview: Number.isFinite(bookingsWithoutReview) ? bookingsWithoutReview : 0,
  };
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

export function reviewRatingValue(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

export function reviewPersonEmail(person) {
  if (!person?.email) return '—';
  return person.email;
}
