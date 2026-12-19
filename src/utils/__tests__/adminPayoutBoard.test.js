import { getDefaultFortnightRange, formatDateParam } from '../teacherHourPricePresets';
import {
  bookingPayoutAmount,
  buildTeacherPayoutItems,
  formatTeacherName,
  inferredHourPrices,
  teacherPayoutFullScreenPath,
} from '../adminPayoutBoard';

describe('getDefaultFortnightRange', () => {
  it('uses the 1st through the 15th on the 4th', () => {
    const [from, to] = getDefaultFortnightRange(new Date(2026, 11, 4));
    expect(formatDateParam(from)).toBe('2026-12-01');
    expect(formatDateParam(to)).toBe('2026-12-15');
  });

  it('uses the 16th through month end on the 19th', () => {
    const [from, to] = getDefaultFortnightRange(new Date(2026, 11, 19));
    expect(formatDateParam(from)).toBe('2026-12-16');
    expect(formatDateParam(to)).toBe('2026-12-31');
  });

  it('keeps the 15th in the first half and the 16th in the second', () => {
    const first = getDefaultFortnightRange(new Date(2026, 11, 15));
    const second = getDefaultFortnightRange(new Date(2026, 11, 16));
    expect(formatDateParam(first[1])).toBe('2026-12-15');
    expect(formatDateParam(second[0])).toBe('2026-12-16');
  });
});

describe('admin payout board helpers', () => {
  it('formats a teacher name', () => {
    expect(formatTeacherName({ name: 'Luis', lastname: 'Gómez' })).toBe('Luis Gómez');
    expect(formatTeacherName({ teacherId: 9 })).toBe('#9');
  });

  it('builds the full-screen teacher payout path', () => {
    expect(
      teacherPayoutFullScreenPath(9, { from: '2026-12-16', to: '2026-12-31', resort: 'CHAPELCO' })
    ).toBe('/dashboard/admin/payouts/9?from=2026-12-16&to=2026-12-31&resort=CHAPELCO');
  });

  it('prefills assigned and referred hour prices from stored teacher rates', () => {
    expect(
      inferredHourPrices({
        hourPrices: { assigned: 38000, referred: 44500 },
      })
    ).toEqual({ assigned: '38000', referred: '44500' });
    expect(
      inferredHourPrices({
        bookings: [
          { type: 'ASSIGNED', hourRate: 38000 },
          { type: 'REFERRED', hourRate: 44500 },
        ],
      })
    ).toEqual({ assigned: '38000', referred: '44500' });
  });

  it('uses hour-price override, then inferred owed amount from pay rates', () => {
    expect(
      bookingPayoutAmount(
        { suggestedTeacherPayoutAmount: 40000, hours: 3, owedAmount: 84000, type: 'ASSIGNED' },
        { assigned: '28000', referred: '34500' }
      )
    ).toBe(84000);
    expect(
      bookingPayoutAmount({ hours: 3, owedAmount: 1000, type: 'ASSIGNED' }, { assigned: '28000' })
    ).toBe(84000);
    expect(bookingPayoutAmount({ hours: 3, owedAmount: 50000, type: 'ASSIGNED' }, {})).toBe(50000);
    expect(bookingPayoutAmount({ hours: 3, hourRate: 28000, type: 'ASSIGNED' }, {})).toBe(84000);
    expect(bookingPayoutAmount({ payoutDone: true, owedAmount: 50000 }, {})).toBe(0);
  });

  it('builds payout items only for selected unpaid bookings with an amount', () => {
    const items = buildTeacherPayoutItems(
      [
        { id: 1, payoutDone: false, owedAmount: 40000 },
        { id: 2, payoutDone: true, owedAmount: 10000 },
        { id: 3, payoutDone: false, hours: 3, type: 'ASSIGNED' },
      ],
      [1, 2, 3],
      { assigned: '28000' }
    );
    expect(items).toEqual([
      { bookingId: 1, amount: 40000, currency: 'ARS' },
      { bookingId: 3, amount: 84000, currency: 'ARS' },
    ]);
  });
});
