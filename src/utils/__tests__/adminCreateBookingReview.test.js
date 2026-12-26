import {
  buildDateRows,
  buildRentalSummary,
  formatHeadcountLabel,
  getHeadcount,
  getReviewOutcome,
  listReviewExtras,
  resolveBroadcastTeacherLabels,
} from '../adminCreateBookingReview';

const t = (key, vars) => {
  if (key === 'adminBookings.createStepper.review.personsSummary') {
    return `${vars.adults} adultos, ${vars.children} niños`;
  }
  return key;
};

describe('adminCreateBookingReview', () => {
  it('formats headcount including zero adults and children', () => {
    expect(getHeadcount(0, 0)).toEqual({ adults: 0, children: 0 });
    expect(formatHeadcountLabel(2, 0, t)).toBe('2 adultos, 0 niños');
    expect(formatHeadcountLabel(0, 3, t)).toBe('0 adultos, 3 niños');
    expect(formatHeadcountLabel('', '', t)).toBe('0 adultos, 0 niños');
  });

  it('builds date rows with locale date, lesson time, and price', () => {
    const rows = buildDateRows(
      [
        { date: '2026-07-12', time: 'ALL_DAY', price: '120000' },
        { date: '', time: 'MORNING', price: '10' },
        { date: '2026-07-13', time: 'MORNING_2_HS', price: '80000' },
      ],
      { language: 'es', currency: 'ARS' }
    );

    expect(rows).toHaveLength(2);
    expect(rows[0].time).toBe('ALL_DAY');
    expect(rows[0].price).toBe('120000');
    expect(rows[0].currency).toBe('ARS');
    expect(rows[0].dateLabel).toMatch(/12/);
    expect(rows[0].dateLabel).not.toBe('2026-07-12');
    expect(rows[1].time).toBe('MORNING_2_HS');
  });

  it('lists extras only when the matching flags are on', () => {
    expect(listReviewExtras({})).toEqual([]);
    expect(
      listReviewExtras({
        includesLaunch: true,
        includesEquipment: true,
        showPriceToTeacher: true,
        needTeacherInvoice: true,
      })
    ).toEqual(['lunch', 'equipment', 'showPriceToTeacher', 'needTeacherInvoice']);
  });

  it('returns a rental summary only when equipment is included', () => {
    const rental = {
      itemId: 4,
      variantId: 9,
      startDate: '2026-07-12',
      endDate: '2026-07-13',
      unitsReserved: 2,
      renterFirstName: 'Ana',
      renterLastName: 'Perez',
      renterHeightCm: 170,
      renterWeightKg: 65,
      renterFootLengthCm: 25,
      renterSkiLevel: 'INTERMEDIATE',
      rentalFulfillment: 'PICKUP_IN_SHOP',
    };
    const items = [
      {
        id: 4,
        name: 'Ski pack',
        variants: [{ id: 9, summary: '160 cm' }],
      },
    ];

    expect(buildRentalSummary({ includesEquipment: false, rental }, items)).toBeNull();

    expect(buildRentalSummary({ includesEquipment: true, rental }, items)).toEqual(
      expect.objectContaining({
        itemName: 'Ski pack',
        variantName: '160 cm',
        renterName: 'Ana Perez',
        unitsReserved: 2,
        rentalFulfillment: 'PICKUP_IN_SHOP',
      })
    );
  });

  it('marks confirmed only when a teacher is set and the product is not group', () => {
    expect(
      getReviewOutcome({ teacherId: 12, isGroupLessonProduct: false, broadcastTeacherIds: [] })
    ).toEqual({ willConfirm: true, shouldBroadcast: false, kind: 'confirmed' });

    expect(
      getReviewOutcome({ teacherId: null, isGroupLessonProduct: false, broadcastTeacherIds: [] })
    ).toEqual({ willConfirm: false, shouldBroadcast: false, kind: 'pending' });

    expect(
      getReviewOutcome({ teacherId: null, isGroupLessonProduct: false, broadcastTeacherIds: [3, 4] })
    ).toEqual({ willConfirm: false, shouldBroadcast: true, kind: 'broadcast' });

    expect(
      getReviewOutcome({ teacherId: 12, isGroupLessonProduct: true, broadcastTeacherIds: [] })
    ).toEqual({ willConfirm: false, shouldBroadcast: false, kind: 'pending' });
  });

  it('resolves broadcast teacher names when those ids are still in the list', () => {
    expect(
      resolveBroadcastTeacherLabels([2, 9], [{ id: 2, name: 'Ana', lastname: 'Paz' }])
    ).toEqual([
      { id: 2, name: 'Ana Paz', resolved: true },
      { id: 9, name: '', resolved: false },
    ]);
  });
});
