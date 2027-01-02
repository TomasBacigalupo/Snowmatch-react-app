import axios from './axios';

export function groupLessonClassesApiBase(useResortAdmin) {
  return useResortAdmin ? '/api/resort-admin/group-lesson-classes' : '/api/admin/group-lesson-classes';
}

export function groupLessonEnrollmentsApiBase(useResortAdmin) {
  return useResortAdmin
    ? '/api/resort-admin/group-lesson-enrollments'
    : '/api/admin/group-lesson-enrollments';
}

/** yyyy-MM-dd in local time */
export function toDateInputValue(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function combineLocalDateAndTime(dateStr, timeStr) {
  const d = String(dateStr || '').trim();
  const t = String(timeStr || '09:00').trim() || '09:00';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  const isoLocal = `${d}T${t.length === 5 ? `${t}:00` : t}`;
  const parsed = new Date(isoLocal);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export function formatClassWhen(startsAt, endsAt) {
  try {
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (Number.isNaN(start.getTime())) return '—';
    const day = start.toLocaleDateString(undefined, {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });
    const st = start.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const et = Number.isNaN(end.getTime())
      ? ''
      : end.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    return et ? `${day} · ${st}–${et}` : `${day} · ${st}`;
  } catch {
    return '—';
  }
}

export function enrollmentCustomerLabel(enrollment) {
  if (!enrollment) return '—';
  if (enrollment.studentName) return enrollment.studentName;
  if (enrollment.clientName) return enrollment.clientName;
  if (enrollment.studentUserId) return `User #${enrollment.studentUserId}`;
  if (enrollment.clientId) return `Client #${enrollment.clientId}`;
  return `Booking #${enrollment.bookingId}`;
}

export function formatMoney(amount, currency = 'ARS') {
  if (amount == null || amount === '') return '—';
  const n = Number(amount);
  if (!Number.isFinite(n)) return String(amount);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'ARS',
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${n} ${currency || ''}`.trim();
  }
}

export async function fetchGroupLessonClasses(params, useResortAdmin = false) {
  const response = await axios.get(groupLessonClassesApiBase(useResortAdmin), { params });
  return Array.isArray(response.data) ? response.data : [];
}

export async function fetchGroupLessonClass(id, useResortAdmin = false) {
  const response = await axios.get(`${groupLessonClassesApiBase(useResortAdmin)}/${id}`);
  return response.data;
}

export async function createGroupLessonClass(body, useResortAdmin = false) {
  const response = await axios.post(groupLessonClassesApiBase(useResortAdmin), body);
  return response.data;
}

export async function updateGroupLessonClass(id, body, useResortAdmin = false) {
  const response = await axios.patch(`${groupLessonClassesApiBase(useResortAdmin)}/${id}`, body);
  return response.data;
}

export async function deleteGroupLessonClass(id, useResortAdmin = false) {
  await axios.delete(`${groupLessonClassesApiBase(useResortAdmin)}/${id}`);
}

export async function createGroupLessonEnrollment(body, useResortAdmin = false) {
  const response = await axios.post(groupLessonEnrollmentsApiBase(useResortAdmin), body);
  return response.data;
}

export async function deleteGroupLessonEnrollment(id, useResortAdmin = false) {
  await axios.delete(`${groupLessonEnrollmentsApiBase(useResortAdmin)}/${id}`);
}
