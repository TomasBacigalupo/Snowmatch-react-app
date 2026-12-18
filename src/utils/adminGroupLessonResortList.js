import { GROUP_LESSON_RESORT_OPTIONS } from './groupLessonResortOptions';

export function timeToInput(value) {
  if (value == null || value === '') return '';
  const text = String(value).trim();
  if (text.length >= 5) return text.slice(0, 5);
  return text;
}

export function getGroupLessonOfferTitle(row) {
  const title = row?.title != null ? String(row.title).trim() : '';
  return title || 'Sin título';
}

export function getGroupLessonResortLabel(row) {
  if (row?.resortDisplayName) return row.resortDisplayName;
  const match = GROUP_LESSON_RESORT_OPTIONS.find((option) => option.value === row?.resort);
  return match?.label || row?.resort || '—';
}

export function getGroupLessonOfferMeta(row) {
  const order = row?.indexPosition != null && row?.indexPosition !== '' ? row.indexPosition : 0;
  return `#${row?.id ?? '—'} · orden ${order}`;
}

export function formatGroupLessonPrice(row) {
  if (row?.price == null || row?.price === '') return '—';
  const currency = row?.currency || 'ARS';
  const amount = Number(row.price);
  if (!Number.isFinite(amount)) {
    return `${row.price} ${currency}`.trim();
  }
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `${row.price} ${currency}`.trim();
  }
}

export function formatGroupLessonSchedule(row) {
  const start = timeToInput(row?.startTime);
  const end = timeToInput(row?.endTime);
  if (start && end) return `${start}–${end}`;
  if (start) return `Desde ${start}`;
  if (end) return `Hasta ${end}`;
  return '—';
}

export function formatGroupLessonAge(row) {
  if (row?.minAge == null || row.minAge === '') return '—';
  return `≥${row.minAge} años`;
}

export function formatGroupLessonMinDays(row) {
  if (row?.minDays == null || row.minDays === '') return '—';
  return `Mín. ${row.minDays} día(s)`;
}

export function formatGroupLessonGearLabel(row) {
  return row?.includesGear ? 'Con equipo' : 'Sin equipo';
}

export function groupLessonMatchesSearch(row, query) {
  const needle = String(query || '')
    .trim()
    .toLowerCase();
  if (!needle) return true;
  const haystack = [
    row?.id,
    row?.title,
    row?.description,
    row?.resort,
    row?.resortDisplayName,
    getGroupLessonResortLabel(row),
    row?.skiLevel,
    row?.price,
    row?.currency,
  ]
    .filter((value) => value != null && value !== '')
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

export function filterGroupLessonResortConfigs(items, { lockedResort, filterResort, filterName } = {}) {
  const resort = lockedResort || filterResort || '';
  return (Array.isArray(items) ? items : []).filter((row) => {
    if (resort && row?.resort !== resort) return false;
    return groupLessonMatchesSearch(row, filterName);
  });
}

export function sortGroupLessonResortConfigs(items) {
  return [...(Array.isArray(items) ? items : [])].sort((a, b) => {
    const resortCmp = String(a?.resort || '').localeCompare(String(b?.resort || ''));
    if (resortCmp !== 0) return resortCmp;
    const orderA = Number(a?.indexPosition ?? 0);
    const orderB = Number(b?.indexPosition ?? 0);
    if (orderA !== orderB) return orderA - orderB;
    return Number(a?.id || 0) - Number(b?.id || 0);
  });
}
