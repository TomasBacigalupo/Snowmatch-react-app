export const DEFAULT_YEAR = 2026;
export const DEFAULT_RESORT = 'CERRO_CATEDRAL';
export const TOP_TEACHERS_CHART_LIMIT = 12;

export function getSeasonRangeForYear(year) {
  return {
    start: new Date(year, 5, 1),
    end: new Date(year, 9, 31),
  };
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
