import {
  filterGroupLessonResortConfigs,
  formatGroupLessonAge,
  formatGroupLessonMinDays,
  formatGroupLessonPrice,
  formatGroupLessonSchedule,
  getGroupLessonOfferMeta,
  getGroupLessonOfferTitle,
  getGroupLessonResortLabel,
  sortGroupLessonResortConfigs,
  timeToInput,
} from '../adminGroupLessonResortList';

const rows = [
  {
    id: 2,
    resort: 'CERRO_BAYO',
    resortDisplayName: 'Cerro Bayo',
    title: 'Kids group',
    description: 'Mañana en nieve',
    skiLevel: 'principiante',
    price: 45000,
    currency: 'ARS',
    indexPosition: 1,
  },
  {
    id: 1,
    resort: 'CERRO_CATEDRAL',
    resortDisplayName: 'Cerro Catedral',
    title: 'Clase grupal adultos',
    description: 'Todo el día',
    skiLevel: 'intermedio',
    price: 80000,
    currency: 'ARS',
    indexPosition: 0,
  },
  {
    id: 3,
    resort: 'CERRO_CATEDRAL',
    title: '',
    description: 'Tarde',
    price: 200,
    currency: 'USD',
    indexPosition: 2,
  },
];

describe('timeToInput', () => {
  it('keeps HH:mm from longer time values', () => {
    expect(timeToInput('09:30:00')).toBe('09:30');
    expect(timeToInput('')).toBe('');
  });
});

describe('group lesson offer display', () => {
  it('falls back to a placeholder title and maps resort labels', () => {
    expect(getGroupLessonOfferTitle(rows[2])).toBe('Sin título');
    expect(getGroupLessonResortLabel(rows[0])).toBe('Cerro Bayo');
    expect(getGroupLessonResortLabel({ resort: 'LA_HOYA' })).toBe('La Hoya');
    expect(getGroupLessonOfferMeta(rows[1])).toBe('#1 · orden 0');
  });

  it('formats price, schedule, age, and min days', () => {
    expect(formatGroupLessonPrice(rows[1])).toMatch(/80/);
    expect(formatGroupLessonPrice({ price: null })).toBe('—');
    expect(formatGroupLessonSchedule({ startTime: '09:00:00', endTime: '12:00:00' })).toBe('09:00–12:00');
    expect(formatGroupLessonSchedule({ startTime: '09:00' })).toBe('Desde 09:00');
    expect(formatGroupLessonAge({ minAge: 6 })).toBe('≥6 años');
    expect(formatGroupLessonMinDays({ minDays: 3 })).toBe('Mín. 3 día(s)');
  });
});

describe('filterGroupLessonResortConfigs', () => {
  it('filters by search text across title, resort, and description', () => {
    const result = filterGroupLessonResortConfigs(rows, { filterName: 'catedral' });
    expect(result.map((row) => row.id)).toEqual([1, 3]);
  });

  it('locks resort admins to their managed resort even if another filter is set', () => {
    const result = filterGroupLessonResortConfigs(rows, {
      lockedResort: 'CERRO_BAYO',
      filterResort: 'CERRO_CATEDRAL',
    });
    expect(result.map((row) => row.id)).toEqual([2]);
  });

  it('filters by selected resort when no lock is present', () => {
    const result = filterGroupLessonResortConfigs(rows, { filterResort: 'CERRO_CATEDRAL' });
    expect(result.map((row) => row.id)).toEqual([1, 3]);
  });
});

describe('sortGroupLessonResortConfigs', () => {
  it('orders by resort, then display order, then id', () => {
    expect(sortGroupLessonResortConfigs(rows).map((row) => row.id)).toEqual([2, 1, 3]);
  });
});
