import {
  applyLessonPricesToDateTimes,
  buildLessonPriceDraft,
  buildLessonPricePayload,
  createLessonDateTimeRow,
  emptySchoolLessonPrice,
  parseLessonPriceAmount,
  resolveLessonListPrice,
  validateLessonPriceDraft,
} from '../schoolLessonPrices';

const CERRO_CATEDRAL_ROW = {
  resort: 'CERRO_CATEDRAL',
  currency: 'ARS',
  price2h: 300000,
  priceHalfDay: 430000,
  priceFullDay: 700000,
  configured: true,
  updatedAt: '2026-12-29T12:00:00.000Z',
};

describe('resolveLessonListPrice', () => {
  it('maps every admin lesson time window to its fixed total', () => {
    expect(resolveLessonListPrice(CERRO_CATEDRAL_ROW, 'MORNING_2_HS')).toBe(300000);
    expect(resolveLessonListPrice(CERRO_CATEDRAL_ROW, 'AFTERNOON_2_HS')).toBe(300000);
    expect(resolveLessonListPrice(CERRO_CATEDRAL_ROW, 'MORNING')).toBe(430000);
    expect(resolveLessonListPrice(CERRO_CATEDRAL_ROW, 'AFTERNOON')).toBe(430000);
    expect(resolveLessonListPrice(CERRO_CATEDRAL_ROW, 'ALL_DAY')).toBe(700000);
  });

  it('returns null when the row or amount is missing or the time is unknown', () => {
    expect(resolveLessonListPrice(null, 'MORNING')).toBeNull();
    expect(resolveLessonListPrice(emptySchoolLessonPrice('CHAPELCO'), 'MORNING')).toBeNull();
    expect(resolveLessonListPrice(CERRO_CATEDRAL_ROW, 'NIGHT')).toBeNull();
    expect(
      resolveLessonListPrice({ ...CERRO_CATEDRAL_ROW, priceHalfDay: null }, 'MORNING')
    ).toBeNull();
  });
});

describe('createLessonDateTimeRow', () => {
  it('autofills the default ALL_DAY row from the catalog', () => {
    expect(createLessonDateTimeRow(CERRO_CATEDRAL_ROW)).toEqual({
      date: '',
      time: 'ALL_DAY',
      price: '700000',
      priceEdited: false,
    });
  });

  it('leaves the price blank when the catalog has no amount for that time', () => {
    expect(
      createLessonDateTimeRow(
        { ...CERRO_CATEDRAL_ROW, price2h: null },
        { date: '2026-08-10', time: 'MORNING_2_HS' }
      )
    ).toEqual({
      date: '2026-08-10',
      time: 'MORNING_2_HS',
      price: '',
      priceEdited: false,
    });
  });
});

describe('applyLessonPricesToDateTimes', () => {
  it('autofills unedited rows from the catalog and clears stale auto prices', () => {
    const rows = [
      { date: '2026-08-10', time: 'MORNING', price: '', priceEdited: false },
      { date: '2026-08-11', time: 'ALL_DAY', price: '700000', priceEdited: false },
      {
        date: '2026-08-12',
        time: 'MORNING_2_HS',
        price: '',
        priceEdited: false,
      },
    ];
    expect(applyLessonPricesToDateTimes(rows, CERRO_CATEDRAL_ROW)).toEqual([
      { date: '2026-08-10', time: 'MORNING', price: '430000', priceEdited: false },
      { date: '2026-08-11', time: 'ALL_DAY', price: '700000', priceEdited: false },
      { date: '2026-08-12', time: 'MORNING_2_HS', price: '300000', priceEdited: false },
    ]);
  });

  it('preserves prices manually typed or set by offers/agency', () => {
    const rows = [
      { date: '2026-08-10', time: 'MORNING', price: '999', priceEdited: true },
      { date: '2026-08-11', time: 'ALL_DAY', price: '700000', priceEdited: false },
    ];
    expect(applyLessonPricesToDateTimes(rows, CERRO_CATEDRAL_ROW)).toEqual(rows);
  });

  it('clears an unedited auto price when the new time has no configured amount', () => {
    const rows = [
      { date: '2026-08-10', time: 'ALL_DAY', price: '700000', priceEdited: false },
    ];
    const rowWithout2h = { ...CERRO_CATEDRAL_ROW, price2h: null };
    expect(
      applyLessonPricesToDateTimes(
        [{ ...rows[0], time: 'MORNING_2_HS' }],
        rowWithout2h
      )
    ).toEqual([
      { date: '2026-08-10', time: 'MORNING_2_HS', price: '', priceEdited: false },
    ]);
  });

  it('returns the same array reference when nothing changes', () => {
    const rows = [
      { date: '2026-08-10', time: 'ALL_DAY', price: '700000', priceEdited: false },
    ];
    expect(applyLessonPricesToDateTimes(rows, CERRO_CATEDRAL_ROW)).toBe(rows);
  });
});

describe('catalog draft conversion and validation', () => {
  it('converts API rows into editable draft strings and back into payload', () => {
    const draft = buildLessonPriceDraft(CERRO_CATEDRAL_ROW);
    expect(draft).toEqual({
      currency: 'ARS',
      price2h: '300000',
      priceHalfDay: '430000',
      priceFullDay: '700000',
    });
    expect(buildLessonPricePayload('CERRO_CATEDRAL', draft)).toEqual({
      resort: 'CERRO_CATEDRAL',
      currency: 'ARS',
      price2h: 300000,
      priceHalfDay: 430000,
      priceFullDay: 700000,
    });
  });

  it('allows blank amounts as null and rejects negative or non-numeric values', () => {
    expect(parseLessonPriceAmount('')).toEqual({ ok: true, value: null });
    expect(parseLessonPriceAmount('123.456')).toEqual({ ok: true, value: 123.46 });
    expect(parseLessonPriceAmount('-1')).toEqual({ ok: false, value: null });
    expect(parseLessonPriceAmount('abc')).toEqual({ ok: false, value: null });
    expect(validateLessonPriceDraft({ price2h: '', priceHalfDay: '0', priceFullDay: '10' })).toEqual({
      ok: true,
      field: null,
    });
    expect(validateLessonPriceDraft({ price2h: 'abc', priceHalfDay: '', priceFullDay: '' })).toEqual({
      ok: false,
      field: 'price2h',
    });
  });
});
