import { format, parseISO } from 'date-fns';
import { enUS, es, ptBR } from 'date-fns/locale';

export const REVIEW_EDIT_STEP = {
  client: 0,
  dates: 1,
  payment: 2,
  teacher: 3,
};

const DATE_LOCALES = {
  es,
  en: enUS,
  pt: ptBR,
};

export function getReviewDateLocale(language) {
  const lang = String(language || 'es').slice(0, 2);
  return DATE_LOCALES[lang] || es;
}

export function formatPersonName(person) {
  if (!person) return '';
  return `${person.name || ''} ${person.lastname || ''}`.trim();
}

export function getHeadcount(adults, children) {
  return {
    adults: Number(adults) || 0,
    children: Number(children) || 0,
  };
}

export function formatHeadcountLabel(adults, children, t) {
  const counts = getHeadcount(adults, children);
  return t('adminBookings.createStepper.review.personsSummary', {
    adults: counts.adults,
    children: counts.children,
    defaultValue: '{{adults}} adultos, {{children}} niños',
  });
}

export function formatReviewDate(dateStr, language) {
  if (!dateStr) return '';
  try {
    const parsed = parseISO(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return format(parsed, 'EEE d MMM yyyy', { locale: getReviewDateLocale(language) });
  } catch {
    return dateStr;
  }
}

export function buildDateRows(dateTimes, { language, currency } = {}) {
  return (dateTimes || [])
    .filter((row) => row?.date)
    .map((row) => ({
      date: row.date,
      dateLabel: formatReviewDate(row.date, language),
      time: row.time || '',
      price: row.price,
      currency: currency || 'ARS',
    }));
}

export function countLessonDays(dateTimes) {
  return (dateTimes || []).filter((row) => row?.date).length;
}

export function listReviewExtras(formData) {
  const extras = [];
  if (formData?.includesLaunch) extras.push('lunch');
  if (formData?.includesEquipment) extras.push('equipment');
  if (formData?.showPriceToTeacher) extras.push('showPriceToTeacher');
  if (formData?.needTeacherInvoice) extras.push('needTeacherInvoice');
  return extras;
}

export function hasSuggestedPayout(formData) {
  const amount = formData?.suggestedTeacherPayoutAmount;
  return amount !== '' && amount != null && Number.isFinite(Number(amount));
}

export function buildRentalSummary(formData, rentalItems = []) {
  if (!formData?.includesEquipment) return null;
  const rental = formData.rental || {};
  const items = Array.isArray(rentalItems) ? rentalItems : [];
  const item = items.find((row) => String(row?.id) === String(rental.itemId));
  const variants = Array.isArray(item?.variants) ? item.variants : [];
  const variant = variants.find((row) => String(row?.id) === String(rental.variantId));
  const renterName = `${rental.renterFirstName || ''} ${rental.renterLastName || ''}`.trim();

  return {
    itemId: rental.itemId || '',
    itemName: item?.name || '',
    variantId: rental.variantId || '',
    variantName: variant?.summary || variant?.name || '',
    startDate: rental.startDate || '',
    endDate: rental.endDate || '',
    unitsReserved: rental.unitsReserved,
    renterName,
    renterHeightCm: rental.renterHeightCm,
    renterWeightKg: rental.renterWeightKg,
    renterFootLengthCm: rental.renterFootLengthCm,
    renterSkiLevel: rental.renterSkiLevel || '',
    rentalFulfillment: rental.rentalFulfillment || 'PICKUP_IN_SHOP',
    rentalDestinationType: rental.rentalDestinationType || '',
    rentalDestinationDetail: rental.rentalDestinationDetail || '',
  };
}

export function getReviewOutcome({ teacherId, isGroupLessonProduct, broadcastTeacherIds } = {}) {
  const shouldBroadcast =
    Array.isArray(broadcastTeacherIds) && broadcastTeacherIds.length > 0 && !teacherId;
  const willConfirm = Boolean(teacherId && !isGroupLessonProduct);
  return {
    willConfirm,
    shouldBroadcast,
    kind: willConfirm ? 'confirmed' : shouldBroadcast ? 'broadcast' : 'pending',
  };
}

export function resolveBroadcastTeacherLabels(ids, teachers) {
  const list = Array.isArray(teachers) ? teachers : [];
  return (ids || []).map((id) => {
    const teacher = list.find((row) => Number(row?.id) === Number(id));
    const name = formatPersonName(teacher);
    return {
      id,
      name,
      resolved: Boolean(name),
    };
  });
}
