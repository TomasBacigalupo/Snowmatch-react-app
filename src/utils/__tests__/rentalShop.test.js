import {
  buildWalkInPayload,
  canConfirmWalkIn,
  quoteSummary,
  rentalDays,
} from '../rentalShop';

describe('rentalDays', () => {
  it('counts exclusive return day', () => {
    expect(rentalDays('2026-07-10', '2026-07-13')).toBe(3);
  });
});

describe('quoteSummary', () => {
  it('reads server quote totals', () => {
    expect(
      quoteSummary({ days: 3, subtotal: 500, discountAmount: 50, total: 450, currency: 'ARS' }),
    ).toEqual({
      days: 3,
      subtotal: 500,
      discountAmount: 50,
      total: 450,
      currency: 'ARS',
    });
  });
});

describe('buildWalkInPayload', () => {
  it('creates a client when none is selected', () => {
    const payload = buildWalkInPayload({
      startDate: '2026-07-10',
      endDate: '2026-07-12',
      client: { name: 'Ana', lastname: 'Paz', cellphone: '111' },
      lines: [{ itemId: 'i1', variantId: 'v1' }],
      paymentMethod: 'CASH',
    });
    expect(payload.client.name).toBe('Ana');
    expect(payload.lines[0].variantId).toBe('v1');
    expect(payload.paymentStatus).toBe('UNPAID');
  });

  it('requires dates, client, and sized lines', () => {
    expect(
      canConfirmWalkIn({
        startDate: '2026-07-10',
        endDate: '2026-07-12',
        client: { name: 'Ana' },
        lines: [{ itemId: 'i1', variantId: 'v1' }],
      }),
    ).toBe(true);
    expect(
      canConfirmWalkIn({
        startDate: '2026-07-10',
        endDate: '2026-07-10',
        client: { name: 'Ana' },
        lines: [{ itemId: 'i1', variantId: 'v1' }],
      }),
    ).toBe(false);
  });
});
