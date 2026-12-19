import {
  buildAdminRatesParams,
  buildAdminRatesSummaryParams,
  formatReviewBookingId,
  parseAdminRatesDate,
  parseAdminRatesResponse,
  parseAdminRatesStars,
  getDefaultReviewRange,
  parseAdminRatesSummaryResponse,
  reviewPersonEmail,
  reviewPersonName,
  reviewRatingValue,
} from '../adminReviews';

describe('adminReviews helpers', () => {
  it('builds a display name from name, email, or id', () => {
    expect(reviewPersonName({ name: 'Ana', lastname: 'Pérez' })).toBe('Ana Pérez');
    expect(reviewPersonName({ email: 'ana@example.com' })).toBe('ana@example.com');
    expect(reviewPersonName({ id: 12 })).toBe('12');
    expect(reviewPersonName(null)).toBe('—');
  });

  it('keeps only stars 1-5', () => {
    expect(parseAdminRatesStars('4')).toBe('4');
    expect(parseAdminRatesStars(5)).toBe('5');
    expect(parseAdminRatesStars('0')).toBe('');
    expect(parseAdminRatesStars('all')).toBe('');
  });

  it('builds query params for the admin rates list', () => {
    expect(buildAdminRatesParams({ page: 1, size: 10 })).toEqual({ page: 1, size: 10 });
    expect(
      buildAdminRatesParams({
        page: 0,
        size: 25,
        q: '  Ana  ',
        stars: '5',
        resort: 'CERRO_CATEDRAL',
      }),
    ).toEqual({
      page: 0,
      size: 25,
      q: 'Ana',
      stars: '5',
      resort: 'CERRO_CATEDRAL',
    });
    expect(
      buildAdminRatesParams({
        page: 0,
        size: 25,
        from: '2026-12-01',
        to: '2026-12-31',
      }),
    ).toEqual({
      page: 0,
      size: 25,
      from: '2026-12-01',
      to: '2026-12-31',
    });
  });

  it('defaults the KPI range to year to date', () => {
    const [from, to] = getDefaultReviewRange(new Date('2026-12-19T12:00:00'));
    expect(from.getFullYear()).toBe(2026);
    expect(from.getMonth()).toBe(0);
    expect(from.getDate()).toBe(1);
    expect(to.getFullYear()).toBe(2026);
    expect(to.getMonth()).toBe(11);
    expect(to.getDate()).toBe(19);
  });

  it('keeps yyyy-MM-dd dates and builds summary params', () => {
    expect(parseAdminRatesDate('2026-12-01')).toBe('2026-12-01');
    expect(parseAdminRatesDate('01-12-2026')).toBe('');
    expect(
      buildAdminRatesSummaryParams({
        from: '2026-12-01',
        to: '2026-12-31',
        resort: 'CERRO_CATEDRAL',
      }),
    ).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
      resort: 'CERRO_CATEDRAL',
    });
  });

  it('reads review KPI counts from the summary payload', () => {
    expect(parseAdminRatesSummaryResponse({ totalReviews: 8, bookingsWithoutReview: 3 })).toEqual({
      totalReviews: 8,
      bookingsWithoutReview: 3,
    });
    expect(parseAdminRatesSummaryResponse({})).toEqual({
      totalReviews: 0,
      bookingsWithoutReview: 0,
    });
  });

  it('reads reviews and totalCount from the API payload', () => {
    expect(parseAdminRatesResponse({ reviews: [{ id: 1 }], totalCount: 9 })).toEqual({
      reviews: [{ id: 1 }],
      totalCount: 9,
    });
    expect(parseAdminRatesResponse({}, { 'x-total-count': '4' })).toEqual({
      reviews: [],
      totalCount: 4,
    });
  });

  it('hides empty booking ids', () => {
    expect(formatReviewBookingId(44)).toBe('44');
    expect(formatReviewBookingId(0)).toBe('—');
    expect(formatReviewBookingId(null)).toBe('—');
  });

  it('reads a positive rating and skips missing scores', () => {
    expect(reviewRatingValue(4)).toBe(4);
    expect(reviewRatingValue('5')).toBe(5);
    expect(reviewRatingValue(null)).toBeNull();
    expect(reviewRatingValue('')).toBeNull();
    expect(reviewRatingValue(0)).toBeNull();
  });

  it('falls back when a person has no email', () => {
    expect(reviewPersonEmail({ email: 'ana@example.com' })).toBe('ana@example.com');
    expect(reviewPersonEmail({})).toBe('—');
    expect(reviewPersonEmail(null)).toBe('—');
  });
});
