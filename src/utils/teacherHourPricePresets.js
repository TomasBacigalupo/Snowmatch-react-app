export const LEVEL_HOUR_PRICE_PRESETS = [
  { level: 0, assigned: 19000, referred: 25500 },
  { level: 1, assigned: 28000, referred: 34500 },
  { level: 2, assigned: 38000, referred: 44500 },
  { level: 3, assigned: 40000, referred: 44500 },
  { level: 4, assigned: 40000, referred: 44500 },
  { level: 5, assigned: 40000, referred: 44500 },
];

export const TEACHER_PAY_ASSOCIATIONS = ['AADIDESS', 'PSIA', 'ISIA', 'OTHER'];
export const DEFAULT_TEACHER_PAY_ASSOCIATION = 'AADIDESS';

/** Default teacher payment rates (first preset). */
export const DEFAULT_TEACHER_HOUR_PRICES = {
  assigned: String(LEVEL_HOUR_PRICE_PRESETS[0].assigned),
  referred: String(LEVEL_HOUR_PRICE_PRESETS[0].referred),
};

/** Editable rates keyed by level preset (`0`–`5`). */
export function buildDefaultLevelHourPrices() {
  return LEVEL_HOUR_PRICE_PRESETS.reduce((acc, preset) => {
    acc[String(preset.level)] = {
      assigned: String(preset.assigned),
      referred: String(preset.referred),
    };
    return acc;
  }, {});
}

/**
 * Map API `teacher-pay-rates` cells into the levelPrices shape used by payout calculators.
 * Falls back to presets for any missing cell.
 */
export function levelPricesFromApiRates(rates) {
  const base = buildDefaultLevelHourPrices();
  if (!Array.isArray(rates) || rates.length === 0) {
    return base;
  }
  for (const cell of rates) {
    const rawLevel = String(cell?.level ?? '');
    const level = rawLevel === '3+' ? '3' : rawLevel;
    const hourType = cell?.hourType;
    if (!base[level] || (hourType !== 'assigned' && hourType !== 'referred')) {
      continue;
    }
    if (cell.amount == null || cell.amount === '') {
      continue;
    }
    base[level][hourType] = String(cell.amount);
  }
  return base;
}

/** Flatten levelPrices object into the PUT body `rates` array. */
export function apiRatesFromLevelPrices(levelPrices) {
  return LEVEL_HOUR_PRICE_PRESETS.flatMap((preset) => {
    const key = String(preset.level);
    const prices = levelPrices?.[key] || {};
    return [
      {
        level: key,
        hourType: 'assigned',
        amount: Number(prices.assigned),
      },
      {
        level: key,
        hourType: 'referred',
        amount: Number(prices.referred),
      },
    ];
  });
}

/** Map a booking teacher.level to a preset key (`0`–`5`). Levels above 5 use `5`. */
export function getTeacherLevelPriceKey(teacherLevel) {
  const level = Number(teacherLevel);
  if (!Number.isFinite(level) || level < 0) {
    return null;
  }
  if (level > 5) {
    return '5';
  }
  return String(Math.trunc(level));
}

export function getDefaultMonthRange() {
  const now = new Date();
  return [
    new Date(now.getFullYear(), now.getMonth(), 1),
    new Date(now.getFullYear(), now.getMonth() + 1, 0),
  ];
}

/** Current half-month: days 1–15, or 16 through the last day of the month. */
export function getDefaultFortnightRange(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  if (day <= 15) {
    return [new Date(year, month, 1), new Date(year, month, 15)];
  }
  return [new Date(year, month, 16), new Date(year, month + 1, 0)];
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function getBookingLessonDate(booking) {
  const firstEvent = booking?.eventList?.[0];
  if (!firstEvent?.start) {
    return null;
  }
  const date = new Date(firstEvent.start);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function bookingInDateRange(booking, rangeStart, rangeEnd) {
  const lessonDate = getBookingLessonDate(booking);
  if (!lessonDate) {
    return false;
  }
  if (rangeStart && lessonDate < startOfDay(rangeStart)) {
    return false;
  }
  if (rangeEnd && lessonDate > endOfDay(rangeEnd)) {
    return false;
  }
  return true;
}

export function formatDateParam(date) {
  if (!date) {
    return '';
  }
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
