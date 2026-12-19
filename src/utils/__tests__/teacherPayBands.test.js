import {
  apiBandsFromDrafts,
  bandDraftsFromApi,
  formatPayBandLabel,
  normalizeResortKey,
  resolveTeacherPayResort,
  resortYearsFromMap,
  resortYearsMap,
  splitLastPayBand,
  yearsForResort,
} from '../teacherPayBands';
import { levelPricesFromApiRates } from '../teacherHourPricePresets';

describe('teacher pay band helpers', () => {
  it('formats open-ended and ranged bands', () => {
    expect(formatPayBandLabel({ min: 0, max: null }, 'h')).toBe('0+ h');
    expect(formatPayBandLabel({ min: 0, max: 50 }, 'h')).toBe('0–50 h');
    expect(formatPayBandLabel({ min: 2, max: 4 }, 'años')).toBe('2–4 años');
  });

  it('round-trips band drafts', () => {
    const drafts = bandDraftsFromApi([
      { id: 1, min: 0, max: 80 },
      { id: 2, min: 80, max: null },
    ]);
    expect(apiBandsFromDrafts(drafts)).toEqual([
      { id: 1, min: 0, max: 80 },
      { id: 2, min: 80, max: null },
    ]);
  });

  it('maps resort years and treats missing years as 0', () => {
    expect(resortYearsMap([{ resort: 'ZERMATT', years: 2 }])).toEqual({ ZERMATT: '2' });
    expect(
      resortYearsFromMap({ ZERMATT: '2', CERRO_CATEDRAL: '3' }, ['ZERMATT', 'CERRO_CATEDRAL'])
    ).toEqual([
      { resort: 'ZERMATT', years: 2 },
      { resort: 'CERRO_CATEDRAL', years: 3 },
    ]);
    expect(yearsForResort([{ resort: 'ZERMATT', years: 2 }], 'CERRO_CATEDRAL')).toBe(0);
    expect(normalizeResortKey('Cerro Catedral')).toBe('CERRO_CATEDRAL');
    expect(normalizeResortKey('El Tarter')).toBe('TARTER');
    expect(
      resortYearsFromMap({ 'Cerro Catedral': '3', ZERMATT: '2' }, ['Cerro Catedral', 'Zermatt'])
    ).toEqual([
      { resort: 'CERRO_CATEDRAL', years: 3 },
      { resort: 'ZERMATT', years: 2 },
    ]);
  });

  it('splits catch-all hour and year bands without overlap', () => {
    expect(splitLastPayBand('hours', [{ min: '0', max: '' }])).toEqual([
      { min: '0', max: '50' },
      { min: '50', max: '' },
    ]);
    expect(splitLastPayBand('years', [{ min: '0', max: '' }])).toEqual([
      { min: '0', max: '0' },
      { min: '1', max: '' },
    ]);
  });

  it('resolves the teacher pay resort the same way as payouts', () => {
    expect(resolveTeacherPayResort('CHAPELCO', ['CERRO_CATEDRAL'])).toBe('CERRO_CATEDRAL');
    expect(resolveTeacherPayResort('CHAPELCO', ['CERRO_CATEDRAL', 'CHAPELCO'])).toBe('CHAPELCO');
  });

  it('keeps mapping API rate cells into the N0–N5 grid', () => {
    const prices = levelPricesFromApiRates([
      { level: '1', hourType: 'assigned', amount: 30000 },
      { level: '1', hourType: 'referred', amount: 36000 },
    ]);
    expect(prices['1']).toEqual({ assigned: '30000', referred: '36000' });
  });
});
