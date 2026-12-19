import getActive from '../getActive';

const LESSON_BOOKINGS = '/dashboard/admin/bookings';
const EQUIPMENT_BOOKINGS = '/dashboard/admin/bookings/equipos';
const LESSON_REVIEWS = '/dashboard/admin/bookings/reviews';
const BOOKING_SIBLINGS = [LESSON_BOOKINGS, EQUIPMENT_BOOKINGS, LESSON_REVIEWS];

describe('getActive', () => {
  it('highlights lesson bookings on the class list and create pages', () => {
    expect(getActive(LESSON_BOOKINGS, LESSON_BOOKINGS, BOOKING_SIBLINGS)).toBe(true);
    expect(getActive(LESSON_BOOKINGS, `${LESSON_BOOKINGS}/new`, BOOKING_SIBLINGS)).toBe(true);
  });

  it('highlights only equipment bookings on the equipos page', () => {
    expect(getActive(LESSON_BOOKINGS, EQUIPMENT_BOOKINGS, BOOKING_SIBLINGS)).toBe(false);
    expect(getActive(EQUIPMENT_BOOKINGS, EQUIPMENT_BOOKINGS, BOOKING_SIBLINGS)).toBe(true);
  });

  it('keeps equipment bookings active on a rental detail page', () => {
    const rentalDetail = `${EQUIPMENT_BOOKINGS}/42`;
    expect(getActive(LESSON_BOOKINGS, rentalDetail, BOOKING_SIBLINGS)).toBe(false);
    expect(getActive(EQUIPMENT_BOOKINGS, rentalDetail, BOOKING_SIBLINGS)).toBe(true);
    expect(getActive(LESSON_REVIEWS, rentalDetail, BOOKING_SIBLINGS)).toBe(false);
  });

  it('highlights only lesson reviews on the reviews page', () => {
    expect(getActive(LESSON_BOOKINGS, LESSON_REVIEWS, BOOKING_SIBLINGS)).toBe(false);
    expect(getActive(EQUIPMENT_BOOKINGS, LESSON_REVIEWS, BOOKING_SIBLINGS)).toBe(false);
    expect(getActive(LESSON_REVIEWS, LESSON_REVIEWS, BOOKING_SIBLINGS)).toBe(true);
  });

  it('keeps prefix matching for nested detail routes without a sibling path', () => {
    expect(getActive('/dashboard/admin/agencies', '/dashboard/admin/agencies/42')).toBe(true);
    expect(getActive('/dashboard/admin/clinics', '/dashboard/admin/clinics/7')).toBe(true);
  });

  it('does not treat a similar path segment as a nested route', () => {
    expect(getActive('/dashboard/admin/rental', '/dashboard/admin/rental-providers')).toBe(false);
  });
});
