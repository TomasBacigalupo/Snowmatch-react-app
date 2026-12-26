import {
  blockLimitErrorMessage,
  datesInRange,
  isOverSickLimit,
  limitInputToValue,
  limitsToPayload,
  memberLimitsToPayload,
  usageByTeacherId,
} from '../blockLimits';

const t = (key, vars) => {
  if (key === 'blockLimits.exceeded') return `${vars.reason} ${vars.used}/${vars.limit} ${vars.month}`;
  if (key === 'blockLimits.reasons.TRAINING') return 'Entrenamiento';
  return key;
};

describe('blockLimits helpers', () => {
  it('treats empty as unlimited and rejects negatives', () => {
    expect(limitInputToValue('')).toBeNull();
    expect(limitInputToValue('0')).toBe(0);
    expect(limitInputToValue('3')).toBe(3);
    expect(limitInputToValue('-1')).toBeUndefined();
  });

  it('builds a school payload and a member payload that can fall back', () => {
    expect(
      limitsToPayload({ SICK: '3', TRAINING: '6', REST: '', COURSE: '', OTHER: '0' })
    ).toEqual({
      ok: true,
      limits: { SICK: 3, TRAINING: 6, REST: null, COURSE: null, OTHER: 0 },
    });
    expect(
      memberLimitsToPayload(
        { SICK: '4', TRAINING: '', REST: '', COURSE: '', OTHER: '' },
        { SICK: false, TRAINING: true, REST: true, COURSE: true, OTHER: true }
      )
    ).toEqual({
      ok: true,
      limits: { SICK: 4, TRAINING: null, REST: null, COURSE: null, OTHER: null },
    });
  });

  it('flags members over the sick limit and maps usage by teacher', () => {
    const usage = {
      members: [
        { teacherId: 42, overSickLimit: true },
        { teacherId: 7, overSickLimit: false },
      ],
    };
    const map = usageByTeacherId(usage);
    expect(isOverSickLimit(map[42])).toBe(true);
    expect(isOverSickLimit(map[7])).toBe(false);
  });

  it('lists each date in a range and explains a limit error', () => {
    expect(datesInRange(new Date(2026, 11, 1), new Date(2026, 11, 3))).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
    ]);
    expect(datesInRange('2026-12-01', '2026-12-03')).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
    ]);
    expect(
      blockLimitErrorMessage(
        { response: { data: { code: 'BLOCK_LIMIT_EXCEEDED', reason: 'TRAINING', month: '2026-12', limit: 3, used: 3 } } },
        t
      )
    ).toBe('Entrenamiento 3/3 2026-12');
  });
});
