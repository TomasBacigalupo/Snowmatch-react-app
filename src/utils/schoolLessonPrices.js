export const SCHOOL_LESSON_PRICE_CURRENCIES = ['ARS', 'CLP', 'USD', 'BRL'];
export const DEFAULT_SCHOOL_LESSON_PRICE_CURRENCY = 'ARS';

/**
 * Admin create-booking lesson time windows mapped to the fixed-total catalog field.
 * Must stay in sync with `SCHOOL_LESSON_TIME_PRICE_FIELDS` in snowmatch-api.
 */
export const SCHOOL_LESSON_TIME_PRICE_FIELDS = {
  MORNING_2_HS: 'price2h',
  AFTERNOON_2_HS: 'price2h',
  MORNING: 'priceHalfDay',
  AFTERNOON: 'priceHalfDay',
  ALL_DAY: 'priceFullDay',
};

export function emptySchoolLessonPrice(resort) {
  return {
    resort: resort || '',
    currency: DEFAULT_SCHOOL_LESSON_PRICE_CURRENCY,
    price2h: null,
    priceHalfDay: null,
    priceFullDay: null,
    configured: false,
    updatedAt: null,
  };
}

/** Resolve the fixed total for a lesson time window. Returns null when not configured. */
export function resolveLessonListPrice(priceRow, lessonTime) {
  if (!priceRow || typeof lessonTime !== 'string') return null;
  const field = SCHOOL_LESSON_TIME_PRICE_FIELDS[lessonTime.trim().toUpperCase()];
  if (!field) return null;
  const amount = priceRow[field];
  if (amount == null || amount === '') return null;
  const n = Number(amount);
  return Number.isFinite(n) ? n : null;
}

/** Value for NumericFormat inputs: blank when there is no configured amount. */
export function lessonPriceInputValue(amount) {
  if (amount == null || amount === '') return '';
  const n = Number(amount);
  return Number.isFinite(n) ? String(n) : '';
}

export function createLessonDateTimeRow(priceRow, overrides = {}) {
  const time = overrides.time || 'ALL_DAY';
  return {
    date: '',
    time,
    price: lessonPriceInputValue(resolveLessonListPrice(priceRow, time)),
    priceEdited: false,
    ...overrides,
  };
}

/**
 * Apply catalog totals to rows that the operator has not edited.
 * Rows with `priceEdited` keep their manual/offer/agency price.
 */
export function applyLessonPricesToDateTimes(dateTimes, priceRow) {
  if (!Array.isArray(dateTimes)) return dateTimes;
  let changed = false;
  const next = dateTimes.map((dateTime) => {
    if (!dateTime || dateTime.priceEdited) return dateTime;
    const nextPrice = lessonPriceInputValue(resolveLessonListPrice(priceRow, dateTime.time));
    if (String(dateTime.price ?? '') === nextPrice) return dateTime;
    changed = true;
    return { ...dateTime, price: nextPrice };
  });
  return changed ? next : dateTimes;
}

export function parseLessonPriceAmount(value) {
  if (value == null || String(value).trim() === '') {
    return { ok: true, value: null };
  }
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    return { ok: false, value: null };
  }
  return { ok: true, value: Math.round(n * 100) / 100 };
}

export function buildLessonPriceDraft(priceRow) {
  const row = priceRow || emptySchoolLessonPrice('');
  return {
    currency: row.currency || DEFAULT_SCHOOL_LESSON_PRICE_CURRENCY,
    price2h: lessonPriceInputValue(row.price2h),
    priceHalfDay: lessonPriceInputValue(row.priceHalfDay),
    priceFullDay: lessonPriceInputValue(row.priceFullDay),
  };
}

export function validateLessonPriceDraft(draft) {
  const fields = ['price2h', 'priceHalfDay', 'priceFullDay'];
  for (const field of fields) {
    const parsed = parseLessonPriceAmount(draft?.[field]);
    if (!parsed.ok) return { ok: false, field };
  }
  return { ok: true, field: null };
}

export function buildLessonPricePayload(resort, draft) {
  const parsed2h = parseLessonPriceAmount(draft?.price2h);
  const parsedHalfDay = parseLessonPriceAmount(draft?.priceHalfDay);
  const parsedFullDay = parseLessonPriceAmount(draft?.priceFullDay);
  return {
    resort,
    currency: draft?.currency || DEFAULT_SCHOOL_LESSON_PRICE_CURRENCY,
    price2h: parsed2h.ok ? parsed2h.value : null,
    priceHalfDay: parsedHalfDay.ok ? parsedHalfDay.value : null,
    priceFullDay: parsedFullDay.ok ? parsedFullDay.value : null,
  };
}

export function formatLessonPriceAmount(amount, currency) {
  if (amount == null || amount === '') return '—';
  const n = Number(amount);
  if (!Number.isFinite(n)) return '—';
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: currency || DEFAULT_SCHOOL_LESSON_PRICE_CURRENCY,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${currency || ''} ${n.toLocaleString('es-AR')}`.trim();
  }
}
