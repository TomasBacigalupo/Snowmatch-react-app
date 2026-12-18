import axios from './axios';

async function fetchBookingsForPair(baseUrl, teacherId, studentId) {
  const year = new Date().getFullYear();
  const params = new URLSearchParams();
  params.append('page', '0');
  params.append('size', '100');
  params.append('teacherId', teacherId);
  params.append('studentId', studentId);
  params.append('year', String(year));
  const current = await axios.get(`${baseUrl}?${params.toString()}`);
  const currentRows = current.data ?? [];
  if (currentRows.length > 0) return currentRows;

  params.set('year', String(year - 1));
  const previous = await axios.get(`${baseUrl}?${params.toString()}`);
  return previous.data ?? [];
}

export function mergeBookingsById(rows) {
  const byId = new Map();
  (rows ?? []).forEach((booking) => {
    if (booking?.id != null) byId.set(booking.id, booking);
  });
  return [...byId.values()].sort((a, b) => Number(b.id) - Number(a.id));
}

export async function fetchBookingsBetweenParticipants(
  participantIds,
  { resortAdmin = false, participants = [] } = {},
) {
  const ids = (participantIds ?? []).filter(Boolean);
  if (ids.length < 2) return [];

  const base = resortAdmin ? '/api/resort-admin/bookings/filter' : '/api/admin/bookings/filter';
  const { teacher, student } = resolveTeacherStudentParticipants(participants);
  if (teacher?.id && student?.id && teacher.role === 'TEACHER' && student.role === 'STUDENT') {
    return mergeBookingsById(await fetchBookingsForPair(base, teacher.id, student.id));
  }

  const [idA, idB] = ids;
  const [asTeacher, asStudent] = await Promise.all([
    fetchBookingsForPair(base, idA, idB),
    fetchBookingsForPair(base, idB, idA),
  ]);

  return mergeBookingsById([...asTeacher, ...asStudent]);
}

export function participantDisplayName(participant) {
  if (!participant) return '—';
  const last = participant.lastname || participant.lastName || '';
  const name = [participant.name, last].filter(Boolean).join(' ').trim();
  return name || participant.email || String(participant.id);
}

export function resolveTeacherStudentParticipants(participants) {
  const list = participants ?? [];
  const teacher = list.find((p) => p.role === 'TEACHER');
  const student = list.find((p) => p.role === 'STUDENT');
  if (teacher && student) return { teacher, student };
  return { teacher: list[0] ?? null, student: list[1] ?? null };
}
