/**
 * Admin helper flow checks (no network): multi-day class id parsing + labels
 * mirror what the sell-seat dialog sends to the API.
 */
import {
  combineLocalDateAndTime,
  enrollmentCustomerLabel,
  formatClassWhen,
  formatMoney,
  groupLessonClassesApiBase,
  groupLessonEnrollmentsApiBase,
  toDateInputValue,
} from '../adminGroupLessonClasses';

describe('admin group lesson classes flow helpers', () => {
  it('builds admin vs resort-admin API bases', () => {
    expect(groupLessonClassesApiBase(false)).toBe('/api/admin/group-lesson-classes');
    expect(groupLessonClassesApiBase(true)).toBe('/api/resort-admin/group-lesson-classes');
    expect(groupLessonEnrollmentsApiBase(false)).toBe('/api/admin/group-lesson-enrollments');
    expect(groupLessonEnrollmentsApiBase(true)).toBe('/api/resort-admin/group-lesson-enrollments');
  });

  it('builds ISO windows for create-class payload', () => {
    const startsAt = combineLocalDateAndTime('2027-07-06', '09:00');
    const endsAt = combineLocalDateAndTime('2027-07-06', '12:00');
    expect(startsAt).toBeTruthy();
    expect(endsAt).toBeTruthy();
    expect(new Date(endsAt).getTime()).toBeGreaterThan(new Date(startsAt).getTime());
  });

  it('parses extra class ids like the sell-seat dialog', () => {
    const selectedId = 11;
    const extraClassIds = '12, 13 14,11';
    const extraIds = String(extraClassIds || '')
      .split(/[\s,]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0 && n !== selectedId);
    expect([selectedId, ...extraIds]).toEqual([11, 12, 13, 14]);
  });

  it('shows per-person payment labels on enrollments', () => {
    const ana = {
      studentName: 'Ana Ski',
      bookingId: 801,
      price: 120000,
      currency: 'ARS',
      paymentStatus: 'PAID',
      paymentMethod: 'TRANSFER',
    };
    expect(enrollmentCustomerLabel(ana)).toBe('Ana Ski');
    expect(formatMoney(ana.price, ana.currency)).toMatch(/120/);
    expect(formatClassWhen('2027-07-06T12:00:00.000Z', '2027-07-06T15:00:00.000Z')).toMatch(/–|-/);
    expect(toDateInputValue(new Date('2027-07-06T15:00:00.000Z'))).toMatch(/2027-07-/);
  });
});
