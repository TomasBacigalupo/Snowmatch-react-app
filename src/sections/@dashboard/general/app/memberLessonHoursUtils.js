export const DEFAULT_YEAR = 2026;
export const DEFAULT_RESORT = 'CERRO_CATEDRAL';
export const TOP_TEACHERS_CHART_LIMIT = 12;
export const SNOWMATCH_BLUE = '#3399FF';

export function getLessonHoursSeriesColors(theme) {
  return {
    assigned: theme.palette.primary.main,
    required: SNOWMATCH_BLUE,
  };
}

/** Calendar months in the Southern ski season (1-indexed): June–October. */
export const SEASON_MONTHS = [6, 7, 8, 9, 10];

export function getSeasonRangeForYear(year) {
  return {
    start: new Date(year, 5, 1),
    end: new Date(year, 9, 31),
  };
}

/**
 * Date range for lesson-hours stats.
 * @param {number} year
 * @param {number|''|null|undefined} month 1-indexed calendar month, or empty for full season
 */
export function getRangeForYearMonth(year, month) {
  if (month) {
    const monthIndex = Number(month) - 1;
    return {
      start: new Date(year, monthIndex, 1),
      end: new Date(year, monthIndex + 1, 0),
    };
  }
  return getSeasonRangeForYear(year);
}

export function formatMonthLabel(month, locale = 'es') {
  const monthIndex = Number(month) - 1;
  if (!Number.isFinite(monthIndex) || monthIndex < 0 || monthIndex > 11) return '';
  const label = new Date(2000, monthIndex, 1).toLocaleString(locale, { month: 'long' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function getYearOptions() {
  const current = new Date().getFullYear();
  const years = [];
  for (let y = current - 4; y <= current + 1; y += 1) {
    years.push(y);
  }
  if (!years.includes(DEFAULT_YEAR)) {
    years.push(DEFAULT_YEAR);
    years.sort((a, b) => a - b);
  }
  return years;
}

export function formatDateParam(date) {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHours(hours) {
  return Number(hours || 0).toFixed(1);
}

export function getTeacherDisplayName(row) {
  return [row?.name, row?.lastName].filter(Boolean).join(' ') || row?.email || '—';
}

export function getRowHours(row) {
  const assigned = Number(row?.assignedHours || 0);
  const required = Number(row?.requiredHours || 0);
  return {
    assigned,
    required,
    total: assigned + required,
  };
}

export function filterTeachersWithBookings(stats = []) {
  return stats.filter((row) => getRowHours(row).total > 0);
}

export function sortTeachersByTotalDesc(teachers = []) {
  return [...teachers].sort((a, b) => getRowHours(b).total - getRowHours(a).total);
}

export function computeLessonHoursTotals(teachers = []) {
  return teachers.reduce(
    (acc, row) => {
      const { assigned, required, total } = getRowHours(row);
      return {
        assigned: acc.assigned + assigned,
        required: acc.required + required,
        total: acc.total + total,
        teachers: acc.teachers + 1,
      };
    },
    { assigned: 0, required: 0, total: 0, teachers: 0 }
  );
}

export function computeHoursByLevel(teachers = []) {
  const byLevel = new Map();

  teachers.forEach((row) => {
    const level = row?.level != null ? Number(row.level) : null;
    const key = Number.isFinite(level) ? level : null;
    const { assigned, required, total } = getRowHours(row);
    const current = byLevel.get(key) || { level: key, assigned: 0, required: 0, total: 0, teachers: 0 };
    byLevel.set(key, {
      level: key,
      assigned: current.assigned + assigned,
      required: current.required + required,
      total: current.total + total,
      teachers: current.teachers + 1,
    });
  });

  return [...byLevel.values()].sort((a, b) => {
    if (a.level == null) return 1;
    if (b.level == null) return -1;
    return a.level - b.level;
  });
}

/** Billable hours: 4h slots count as 3h; otherwise cap at 6h (matches API LessonHoursNormalizer). */
export function normalizeLessonHours(start, end) {
  if (!start || !end) return 0;
  const s = start instanceof Date ? start : new Date(start);
  const e = end instanceof Date ? end : new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e <= s) return 0;
  const hours = (e.getTime() - s.getTime()) / 3_600_000;
  if (hours === 4) return 3;
  return Math.min(hours, 6);
}

function parseDateParamBound(value, endOfDay = false) {
  if (!value) return null;
  const date = new Date(`${value}T${endOfDay ? '23:59:59' : '00:00:00'}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function eventStartsInRange(event, fromDate, toDate) {
  if (!event?.start || !fromDate || !toDate) return false;
  const start = new Date(event.start);
  if (Number.isNaN(start.getTime())) return false;
  return start >= fromDate && start <= toDate;
}

/**
 * Keep only events whose start is in [from, to], and classify hours like the stats API.
 * Returns null when no in-range events remain.
 */
export function filterBookingToLessonHoursRange(booking, from, to) {
  const fromDate = parseDateParamBound(from, false);
  const toDate = parseDateParamBound(to, true);
  if (!fromDate || !toDate) return null;

  const eventList = (Array.isArray(booking?.eventList) ? booking.eventList : []).filter((event) =>
    eventStartsInRange(event, fromDate, toDate)
  );
  if (!eventList.length) return null;

  let assignedHours = 0;
  let requiredHours = 0;
  const bookingType = String(booking?.type || '').toUpperCase();

  eventList.forEach((event) => {
    const hours = normalizeLessonHours(event.start, event.end);
    const eventType =
      event?.eventType == null || event.eventType === ''
        ? null
        : String(event.eventType).toUpperCase();

    if (bookingType === 'ASSIGNED' && (eventType === 'CLASS' || eventType == null)) {
      assignedHours += hours;
    }
    if (bookingType === 'REFERRED' && (eventType === 'REFERRED' || eventType == null)) {
      requiredHours += hours;
    }
  });

  const totalHours = assignedHours + requiredHours;
  if (totalHours <= 0) return null;

  const latestStart = Math.max(
    ...eventList.map((event) => new Date(event.start).getTime()).filter((t) => Number.isFinite(t))
  );

  return {
    ...booking,
    eventList,
    assignedHours,
    requiredHours,
    totalHours,
    latestStart: Number.isFinite(latestStart) ? latestStart : 0,
  };
}

export function sortBookingsByLatestClassDesc(bookings = []) {
  return [...bookings].sort((a, b) => (b.latestStart || 0) - (a.latestStart || 0));
}

export function computeBookingsHoursTotals(bookings = []) {
  return bookings.reduce(
    (acc, booking) => ({
      assigned: acc.assigned + Number(booking.assignedHours || 0),
      required: acc.required + Number(booking.requiredHours || 0),
      total: acc.total + Number(booking.totalHours || 0),
    }),
    { assigned: 0, required: 0, total: 0 }
  );
}

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Inclusive `YYYY-MM` keys between two dates. */
export function listYearMonthsBetween(start, end) {
  const from = toDate(start);
  const to = toDate(end);
  if (!from || !to) return [];

  let year = from.getFullYear();
  let month = from.getMonth();
  const endYear = to.getFullYear();
  const endMonth = to.getMonth();
  if (year > endYear || (year === endYear && month > endMonth)) return [];

  const months = [];
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${year}-${String(month + 1).padStart(2, '0')}`);
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
  return months;
}

const SEASON_MONTH_I18N_KEYS = {
  6: 'jun',
  7: 'jul',
  8: 'aug',
  9: 'sep',
  10: 'oct',
};

export function formatYearMonthShortLabel(yearMonth, t) {
  const monthNumber = Number(String(yearMonth || '').slice(5, 7));
  const key = SEASON_MONTH_I18N_KEYS[monthNumber];
  if (key && typeof t === 'function') {
    return t(`adminSchoolMemberLessons.months.${key}`);
  }
  return yearMonth || '';
}

/** Sum filtered teachers' monthly assigned/required hours onto the range's month axis. */
export function aggregateMemberLessonHoursByMonth(teachers = [], monthKeys = []) {
  const byMonth = new Map(
    monthKeys.map((month) => [month, { month, assigned: 0, required: 0 }])
  );

  teachers.forEach((row) => {
    (Array.isArray(row?.months) ? row.months : []).forEach((bucket) => {
      const current = byMonth.get(bucket?.month);
      if (!current) return;
      current.assigned += Number(bucket.assignedHours || 0);
      current.required += Number(bucket.requiredHours || 0);
    });
  });

  return monthKeys.map((month) => byMonth.get(month));
}
