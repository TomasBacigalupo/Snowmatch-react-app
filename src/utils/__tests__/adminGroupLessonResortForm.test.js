import {
  formatGroupLessonAverageStars,
  formatGroupLessonOverviewRevenue,
  mapGroupLessonRowToForm,
  parseGroupLessonProductOverview,
} from '../adminGroupLessonResortForm';
import { buildAdminRatesParams } from '../adminReviews';

describe('admin group lesson product helpers', () => {
  it('maps an offer row into the settings form', () => {
    expect(
      mapGroupLessonRowToForm({
        id: 12,
        resort: 'CERRO_CATEDRAL',
        price: 80000,
        currency: 'ARS',
        title: 'Clase grupal adultos',
        includesGear: true,
        minAge: 8,
        startTime: '09:00:00',
        indexPosition: 1,
        esFaqs: [{ question: '¿Nivel?', answer: 'Intermedio' }],
      }),
    ).toMatchObject({
      id: 12,
      resort: 'CERRO_CATEDRAL',
      price: '80000',
      title: 'Clase grupal adultos',
      includesGear: true,
      minAge: '8',
      startTime: '09:00',
      indexPosition: '1',
      esFaqs: [{ question: '¿Nivel?', answer: 'Intermedio' }],
    });
  });

  it('parses product overview KPIs and falls back to zeros', () => {
    expect(
      parseGroupLessonProductOverview({
        bookingCount: 3,
        revenue: 160000,
        currency: 'ARS',
        averageStars: 4.5,
        reviewCount: 2,
        bookingsWithoutReview: 1,
      }),
    ).toEqual({
      bookingCount: 3,
      revenue: 160000,
      currency: 'ARS',
      averageStars: 4.5,
      reviewCount: 2,
      bookingsWithoutReview: 1,
    });
    expect(parseGroupLessonProductOverview({})).toEqual({
      bookingCount: 0,
      revenue: 0,
      currency: 'ARS',
      averageStars: null,
      reviewCount: 0,
      bookingsWithoutReview: 0,
    });
  });

  it('formats revenue and average stars for the KPI strip', () => {
    expect(formatGroupLessonOverviewRevenue({ revenue: 80000, currency: 'ARS' })).toContain('80');
    expect(formatGroupLessonAverageStars(4.5)).toBe('4.5');
    expect(formatGroupLessonAverageStars(null)).toBe('—');
  });

  it('adds groupLessonConfigId to admin rates params', () => {
    expect(
      buildAdminRatesParams({
        page: 0,
        size: 25,
        from: '2026-01-01',
        to: '2026-12-19',
        groupLessonConfigId: 12,
      }),
    ).toEqual({
      page: 0,
      size: 25,
      from: '2026-01-01',
      to: '2026-12-19',
      groupLessonConfigId: '12',
    });
  });
});
