import {
  canDecrementHeadcount,
  canSaveHeadcount,
  headcountTotal,
  isHeadcountDirty,
  parseHeadcountValue,
  sanitizeHeadcountInput,
} from '../adminBookingParticipants';

describe('parseHeadcountValue', () => {
  it('treats empty and invalid values as 0', () => {
    expect(parseHeadcountValue('')).toBe(0);
    expect(parseHeadcountValue(null)).toBe(0);
    expect(parseHeadcountValue('abc')).toBe(0);
    expect(parseHeadcountValue(-2)).toBe(0);
  });

  it('floors valid numbers', () => {
    expect(parseHeadcountValue('3')).toBe(3);
    expect(parseHeadcountValue(2.9)).toBe(2);
  });
});

describe('sanitizeHeadcountInput', () => {
  it('keeps only digits', () => {
    expect(sanitizeHeadcountInput('1a2')).toBe('12');
    expect(sanitizeHeadcountInput('')).toBe('');
  });
});

describe('headcountTotal', () => {
  it('adds adults and children', () => {
    expect(headcountTotal('2', '1')).toBe(3);
    expect(headcountTotal('', '4')).toBe(4);
  });
});

describe('isHeadcountDirty', () => {
  it('compares parsed draft values with the booking', () => {
    const booking = { adults: 2, children: 1 };
    expect(isHeadcountDirty('2', '1', booking)).toBe(false);
    expect(isHeadcountDirty('3', '1', booking)).toBe(true);
  });
});

describe('canSaveHeadcount', () => {
  const booking = { adults: 2, children: 1 };

  it('requires a dirty draft at or above named count', () => {
    expect(canSaveHeadcount({ adults: '2', children: '1', namedCount: 1, booking })).toBe(false);
    expect(canSaveHeadcount({ adults: '3', children: '1', namedCount: 1, booking })).toBe(true);
    expect(canSaveHeadcount({ adults: '1', children: '0', namedCount: 2, booking })).toBe(false);
    expect(
      canSaveHeadcount({ adults: '3', children: '1', namedCount: 1, booking, saving: true })
    ).toBe(false);
  });
});

describe('canDecrementHeadcount', () => {
  it('blocks going below named students', () => {
    expect(canDecrementHeadcount('2', '0', 2, 'adults')).toBe(false);
    expect(canDecrementHeadcount('2', '1', 2, 'adults')).toBe(true);
    expect(canDecrementHeadcount('1', '0', 1, 'children')).toBe(true);
  });
});
