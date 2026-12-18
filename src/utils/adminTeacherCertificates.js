import axios from './axios';

export function teacherIdOf(teacher) {
  const raw = teacher?.id ?? teacher?.userId;
  if (raw == null || raw === '') return null;
  return String(raw);
}

export function certificateBelongsToTeacher(certificate, teacherId) {
  if (teacherId == null || teacherId === '') return false;
  const wanted = String(teacherId);
  const ids = [certificate?.userId, certificate?.instructor?.id, certificate?.instructor?.userId];
  return ids.some((id) => id != null && String(id) === wanted);
}

export function certificatesForTeacher(submissions, teacherId) {
  if (teacherId == null || teacherId === '') return [];
  return (Array.isArray(submissions) ? submissions : []).filter((row) =>
    certificateBelongsToTeacher(row, teacherId)
  );
}

export function certificateStateKey(state) {
  if (state === 'VERIFIED') return 'verified';
  if (state === 'REJECTED') return 'rejected';
  if (state === 'NEEDS_VERIFICATION') return 'pending';
  return 'unknown';
}

export function certificateStateColor(state) {
  if (state === 'VERIFIED') return 'success';
  if (state === 'REJECTED') return 'error';
  if (state === 'NEEDS_VERIFICATION') return 'warning';
  return 'default';
}

export function certificateTitle(certificate) {
  return certificate?.requirement?.name || certificate?.fileName || certificate?.name || '—';
}

export async function fetchInstructorCertificateSubmissions({ userId, resort, state } = {}) {
  const params = {};
  if (userId != null && userId !== '') params.userId = userId;
  if (resort) params.resort = resort;
  if (state) params.state = state;
  const response = await axios.get('/api/admin/instructor-certificates', { params });
  return Array.isArray(response.data) ? response.data : [];
}

export async function fetchTeacherCertificates(teacherId) {
  const id = teacherIdOf({ id: teacherId });
  if (id == null) return [];
  const rows = await fetchInstructorCertificateSubmissions({ userId: id });
  return certificatesForTeacher(rows, id);
}

export async function fetchAdminTeacherProfile(teacherId) {
  const id = teacherIdOf({ id: teacherId });
  if (id == null) return null;
  const response = await axios.get(`/api/admin/users/${id}`);
  return response.data || null;
}

export function mergeTeacherDetails(participant, profile) {
  if (!participant && !profile) return null;
  return {
    ...(participant || {}),
    ...(profile || {}),
    id: profile?.id ?? participant?.id ?? participant?.userId,
    imageLink: profile?.imageLink || participant?.avatarUrl || participant?.avatar || participant?.imageLink,
  };
}
