import { timeToInput } from './adminGroupLessonResortList';

export const EMPTY_GROUP_LESSON_FORM = {
  id: null,
  resort: '',
  price: '',
  currency: 'ARS',
  imageUrl: '',
  title: '',
  description: '',
  includesGear: false,
  skiLevel: '',
  minAge: '',
  minDays: '',
  startTime: '',
  endTime: '',
  indexPosition: '0',
  esFaqs: [],
  enFaqs: [],
  ptFaqs: [],
};

export const GROUP_LESSON_FAQ_LANGS = [
  { key: 'esFaqs', label: 'Español' },
  { key: 'enFaqs', label: 'English' },
  { key: 'ptFaqs', label: 'Português' },
];

export function emptyGroupLessonFaq() {
  return { question: '', answer: '' };
}

export function mapGroupLessonFaqsFromRow(faqs) {
  if (!Array.isArray(faqs)) return [];
  return faqs.map((faq) => ({
    question: faq?.question != null ? String(faq.question) : '',
    answer: faq?.answer != null ? String(faq.answer) : '',
  }));
}

export function mapGroupLessonRowToForm(row) {
  if (!row) return { ...EMPTY_GROUP_LESSON_FORM };
  return {
    id: row.id ?? null,
    resort: row.resort || '',
    price: row?.price != null ? String(row.price) : '',
    currency: row?.currency || 'ARS',
    imageUrl: row?.imageUrl || '',
    title: row?.title || '',
    description: row?.description || '',
    includesGear: Boolean(row?.includesGear),
    skiLevel: row?.skiLevel || '',
    minAge: row?.minAge != null && row?.minAge !== '' ? String(row.minAge) : '',
    minDays: row?.minDays != null && row?.minDays !== '' ? String(row.minDays) : '',
    startTime: timeToInput(row?.startTime),
    endTime: timeToInput(row?.endTime),
    indexPosition:
      row?.indexPosition != null && row?.indexPosition !== '' ? String(row.indexPosition) : '0',
    esFaqs: mapGroupLessonFaqsFromRow(row?.esFaqs),
    enFaqs: mapGroupLessonFaqsFromRow(row?.enFaqs),
    ptFaqs: mapGroupLessonFaqsFromRow(row?.ptFaqs),
  };
}

export function groupLessonConfigApiBase(useResortAdmin) {
  return useResortAdmin
    ? '/api/resort-admin/group-lesson-resort-config'
    : '/api/admin/group-lesson-resort-config';
}

export function groupLessonRatesApiBase(useResortAdmin) {
  return useResortAdmin ? '/api/resort-admin/rates' : '/api/admin/rates';
}

export function parseGroupLessonProductOverview(data) {
  const bookingCount = Number(data?.bookingCount);
  const revenue = Number(data?.revenue);
  const averageStars = data?.averageStars == null || data?.averageStars === '' ? null : Number(data.averageStars);
  const reviewCount = Number(data?.reviewCount);
  const bookingsWithoutReview = Number(data?.bookingsWithoutReview);
  return {
    bookingCount: Number.isFinite(bookingCount) ? bookingCount : 0,
    revenue: Number.isFinite(revenue) ? revenue : 0,
    currency: data?.currency ? String(data.currency) : 'ARS',
    averageStars: averageStars != null && Number.isFinite(averageStars) ? averageStars : null,
    reviewCount: Number.isFinite(reviewCount) ? reviewCount : 0,
    bookingsWithoutReview: Number.isFinite(bookingsWithoutReview) ? bookingsWithoutReview : 0,
  };
}

export function formatGroupLessonOverviewRevenue(overview) {
  const amount = Number(overview?.revenue);
  const currency = overview?.currency || 'ARS';
  if (!Number.isFinite(amount)) return '—';
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`.trim();
  }
}

export function formatGroupLessonAverageStars(value) {
  if (value == null || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(1);
}
