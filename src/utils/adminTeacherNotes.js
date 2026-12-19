import axios from './axios';
import { teacherIdOf } from './adminTeacherCertificates';

export function canManageTeacherNotes(role) {
  return role === 'ADMIN' || role === 'SCHOOL_ADMIN';
}

export function teacherNoteAuthorName(note) {
  const name = [note?.createdBy?.name, note?.createdBy?.lastname].filter(Boolean).join(' ').trim();
  return name || note?.createdBy?.email || '—';
}

export function canEditTeacherNote(note, userId) {
  if (note?.createdByUserId == null || userId == null) return false;
  return String(note.createdByUserId) === String(userId);
}

export function canDeleteTeacherNote(note, { userId, role } = {}) {
  if (role === 'ADMIN') return true;
  return canEditTeacherNote(note, userId);
}

export async function fetchTeacherAdminNotes(teacherId) {
  const id = teacherIdOf({ id: teacherId });
  if (id == null) return [];
  const response = await axios.get(`/api/admin/teachers/${id}/notes`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function createTeacherAdminNote(teacherId, body) {
  const id = teacherIdOf({ id: teacherId });
  const response = await axios.post(`/api/admin/teachers/${id}/notes`, { body });
  return response.data;
}

export async function updateTeacherAdminNote(teacherId, noteId, body) {
  const id = teacherIdOf({ id: teacherId });
  const response = await axios.put(`/api/admin/teachers/${id}/notes/${noteId}`, { body });
  return response.data;
}

export async function deleteTeacherAdminNote(teacherId, noteId) {
  const id = teacherIdOf({ id: teacherId });
  await axios.delete(`/api/admin/teachers/${id}/notes/${noteId}`);
}
