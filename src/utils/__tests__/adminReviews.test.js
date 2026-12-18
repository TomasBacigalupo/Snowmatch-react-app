import {
  buildAdminRatesParams,
  formatReviewBookingId,
  parseAdminRatesResponse,
  parseAdminRatesStars,
  reviewPersonName,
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
});
