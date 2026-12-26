export const BLOCK_REASONS = ['SICK', 'TRAINING', 'REST', 'COURSE', 'OTHER'];

export const DEFAULT_SCHOOL_BUSINESS_ID = 13;

export function emptyLimitForm() {
  return BLOCK_REASONS.reduce((acc, reason) => {
    acc[reason] = '';
    return acc;
  }, {});
}

/** Empty string means unlimited. 0 means none allowed. */
export function limitInputToValue(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return undefined;
  return n;
}

export function limitsFromApi(limits) {
  const form = emptyLimitForm();
  BLOCK_REASONS.forEach((reason) => {
    const value = limits?.[reason];
    form[reason] = value == null ? '' : String(value);
  });
  return form;
}

export function limitsToPayload(form) {
  const limits = {};
  for (const reason of BLOCK_REASONS) {
    const value = limitInputToValue(form?.[reason]);
    if (value === undefined) {
      return { ok: false, reason };
    }
    limits[reason] = value;
  }
  return { ok: true, limits };
}

export function memberLimitsToPayload(form, useSchool) {
  const limits = {};
  for (const reason of BLOCK_REASONS) {
    if (useSchool?.[reason]) {
      limits[reason] = null;
      continue;
    }
    const value = limitInputToValue(form?.[reason]);
    if (value === undefined) return { ok: false, reason };
    limits[reason] = value;
  }
  return { ok: true, limits };
}

export function usageByTeacherId(usage) {
  const map = {};
  (usage?.members || []).forEach((member) => {
    if (member?.teacherId != null) map[member.teacherId] = member;
  });
  return map;
}

export function isOverSickLimit(memberUsage) {
  return Boolean(memberUsage?.overSickLimit);
}

export function formatAllowance(reasonUsage, t) {
  if (!reasonUsage) return '';
  if (reasonUsage.limit == null) {
    return t('blockLimits.unlimitedUsed', { used: reasonUsage.used ?? 0 });
  }
  return t('blockLimits.usedOfLimit', {
    used: reasonUsage.used ?? 0,
    limit: reasonUsage.limit,
  });
}

export function blockLimitErrorMessage(error, t) {
  const data = error?.response?.data || error?.data || error;
  if (data?.code === 'BLOCK_LIMIT_EXCEEDED') {
    return t('blockLimits.exceeded', {
      reason: t(`blockLimits.reasons.${data.reason}`),
      month: data.month,
      limit: data.limit,
      used: data.used,
    });
  }
  if (typeof data?.message === 'string' && data.message) return data.message;
  if (typeof error?.message === 'string' && error.message) return error.message;
  return t('blockLimits.saveError');
}

function toLocalDate(value) {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  if (typeof value.toDate === 'function') return value.toDate();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function datesInRange(start, end) {
  const first = toLocalDate(start);
  const lastDate = toLocalDate(end);
  if (!first || !lastDate) return [];
  const dates = [];
  const cursor = new Date(first);
  cursor.setHours(0, 0, 0, 0);
  const last = new Date(lastDate);
  last.setHours(0, 0, 0, 0);
  if (cursor > last) return [];
  while (cursor <= last) {
    const year = cursor.getFullYear();
    const month = String(cursor.getMonth() + 1).padStart(2, '0');
    const day = String(cursor.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export function currentMonthKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
}
