import {
  combineLocalDateAndTime,
  enrollmentCustomerLabel,
  formatMoney,
  toDateInputValue,
} from '../adminGroupLessonClasses';

describe('adminGroupLessonClasses helpers', () => {
  it('formats local date input', () => {
    expect(toDateInputValue(new Date('2027-07-15T15:00:00.000Z'))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('combines date and time to ISO', () => {
    const iso = combineLocalDateAndTime('2027-07-01', '09:00');
    expect(iso).toBeTruthy();
    expect(new Date(iso).toISOString()).toBe(iso);
  });

  it('labels enrollment customers', () => {
    expect(enrollmentCustomerLabel({ studentName: 'Ana Pro' })).toBe('Ana Pro');
    expect(enrollmentCustomerLabel({ clientName: 'Bruno' })).toBe('Bruno');
    expect(enrollmentCustomerLabel({ bookingId: 9 })).toBe('Booking #9');
  });

  it('formats money', () => {
    expect(formatMoney(120000, 'ARS')).toContain('120');
  });
});
