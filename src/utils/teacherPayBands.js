const RESORT_LABELS = {
  CERRO_CATEDRAL: 'Cerro Catedral',
  CERRO_BAYO: 'Cerro Bayo',
  CHAPELCO: 'Chapelco',
  LAGO_HERMOSO: 'Lago Hermoso',
  CERRO_CASTOR: 'Cerro Castor',
  'LAS_LEÑAS': 'Las Leñas',
  ZERMATT: 'Zermatt',
  GRANDVALIRA: 'Grandvalira',
  SOLDEU: 'Soldeu',
  TARTER: 'El Tarter',
  CANILLO: 'Canillo',
  EL_COLORADO: 'El Colorado',
  LA_PARVA: 'La Parva',
  VALLE_NEVADO: 'Valle Nevado',
  ASPEN: 'Aspen',
  VAIL: 'Vail',
  PORTILLO: 'Portillo',
  NEVADOS_DE_CHILLAN: 'Nevados de Chillán',
  PARK_CITY: 'Park City',
  JACKSON_HOLE: 'Jackson Hole',
  TELLURIDE: 'Telluride',
  BIG_SKY: 'Big Sky',
  ALTA: 'Alta',
  SNOWBIRD: 'Snowbird',
  VERBIER: 'Verbier',
  ST_MORITZ: 'St. Moritz',
  CHAMONIX: 'Chamonix',
  COURCHEVEL: 'Courchevel',
  ST_ANTON: 'St. Anton',
  ISCHGL: 'Ischgl',
  SIERRA_NEVADA: 'Sierra Nevada',
  BAQUEIRA_BERET: 'Baqueira-Beret',
  CORTINA_D_AMPEZZO: "Cortina d'Ampezzo",
  OTHER: 'Other',
};

const RESORT_LABEL_TO_KEY = Object.fromEntries(
  Object.entries(RESORT_LABELS).map(([key, label]) => [label.toLowerCase(), key])
);

export const TEACHER_PAY_RESORT_KEYS = Object.keys(RESORT_LABELS);

export function normalizeResortKey(value) {
  if (value == null || value === '') return '';
  const raw = typeof value === 'string' ? value.trim() : String(value.value || value.name || '').trim();
  if (!raw) return '';
  if (RESORT_LABELS[raw]) return raw;
  return RESORT_LABEL_TO_KEY[raw.toLowerCase()] || raw;
}

export function resolveTeacherPayResort(bookingResort, teacherResorts) {
  const resorts = [...new Set((teacherResorts || []).map(normalizeResortKey).filter(Boolean))];
  const booking = normalizeResortKey(bookingResort) || null;
  if (resorts.length === 1) return resorts[0];
  if (booking && resorts.includes(booking)) return booking;
  if (resorts.length > 0) return resorts[0];
  return booking;
}

export function formatPayBandLabel(band, unit) {
  if (!band) return '—';
  const min = band.min ?? band.minHours ?? band.minYears ?? 0;
  const max = band.max ?? band.maxHours ?? band.maxYears;
  if (max == null || max === '') {
    return `${min}+ ${unit}`.trim();
  }
  return `${min}–${max} ${unit}`.trim();
}

export function emptyHourBandDraft() {
  return { min: '0', max: '' };
}

export function emptyYearBandDraft() {
  return { min: '0', max: '' };
}

export function bandDraftsFromApi(bands) {
  if (!Array.isArray(bands) || bands.length === 0) {
    return [{ min: '0', max: '' }];
  }
  return bands.map((band) => ({
    id: band.id,
    min: String(band.min ?? 0),
    max: band.max == null ? '' : String(band.max),
  }));
}

export function apiBandsFromDrafts(drafts) {
  return (drafts || []).map((draft) => ({
    id: draft.id,
    min: Number(draft.min),
    max: draft.max === '' || draft.max == null ? null : Number(draft.max),
  }));
}

export function splitLastPayBand(kind, bands) {
  const next = (bands || []).map((band) => ({ ...band }));
  if (!next.length) {
    return [{ min: '0', max: '' }];
  }
  const last = next[next.length - 1];
  const min = Number(last.min) || 0;
  const open = last.max === '' || last.max == null;
  const splitAt = open ? min + (kind === 'years' ? 1 : 50) : Number(last.max);
  if (open) {
    last.max = String(kind === 'years' ? splitAt - 1 : splitAt);
  }
  next.push({ min: String(splitAt), max: '' });
  return next;
}

export function resortYearsMap(resortYears) {
  const map = {};
  for (const row of resortYears || []) {
    const resort = normalizeResortKey(row?.resort);
    if (!resort) continue;
    map[resort] = row.years == null ? '' : String(row.years);
  }
  return map;
}

export function resortYearsFromMap(map, resorts = []) {
  const keys = new Set([
    ...Object.keys(map || {}).map(normalizeResortKey),
    ...(resorts || []).map(normalizeResortKey).filter(Boolean),
  ]);
  return [...keys]
    .map((resort) => {
      const raw = map?.[resort] ?? map?.[Object.keys(map || {}).find((key) => normalizeResortKey(key) === resort)];
      if (raw === '' || raw == null) return null;
      const years = Number(raw);
      if (!Number.isInteger(years) || years < 0) return null;
      return { resort, years };
    })
    .filter(Boolean);
}

export function yearsForResort(resortYears, resort) {
  const found = (resortYears || []).find((row) => row?.resort === resort);
  if (!found || found.years == null || found.years === '') return 0;
  const years = Number(found.years);
  return Number.isFinite(years) && years >= 0 ? Math.trunc(years) : 0;
}
