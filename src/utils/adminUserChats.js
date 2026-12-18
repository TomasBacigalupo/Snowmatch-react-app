import { formatDistanceToNowStrict } from 'date-fns';
import { participantDisplayName } from './adminUserChatBookings';

export { participantDisplayName };

export function conversationIdOf(conversation) {
  if (!conversation) return null;
  const id = conversation.conversationId ?? conversation.id;
  return id == null || id === '' ? null : String(id);
}

export function participantAvatarSrc(participant) {
  if (!participant) return undefined;
  const src = participant.avatarUrl || participant.avatar || participant.imageLink || participant.imagekey;
  if (!src) return undefined;
  const value = String(src).trim();
  return value || undefined;
}

export function parseAdminChatDate(raw) {
  if (!raw) return null;
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? null : raw;
  }
  if (typeof raw === 'string') {
    const value =
      raw.includes('T') && !raw.includes('Z') && !/[+-]\d{2}:?\d{2}$/.test(raw) ? `${raw}Z` : raw;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

export function conversationPreviewText(conversation, t) {
  const messages = conversation?.messages || [];
  const last = messages.length ? messages[messages.length - 1] : null;
  if (!last) return t ? t('adminUserChats.noMessages') : '—';
  if (last.contentType === 'image') return t ? t('adminUserChats.photoPreview') : 'Photo';
  const body = String(last.body || '').trim();
  return body || (t ? t('adminUserChats.noMessages') : '—');
}

export function conversationLastActivityDate(conversation) {
  const messages = conversation?.messages || [];
  const last = messages.length ? messages[messages.length - 1] : null;
  return parseAdminChatDate(last?.createdAt || conversation?.lastMessageAt || conversation?.createdAt);
}

export function conversationActivityLabel(conversation) {
  const date = conversationLastActivityDate(conversation);
  if (!date) return '—';
  try {
    return formatDistanceToNowStrict(date, { addSuffix: true });
  } catch {
    return '—';
  }
}

export function participantRoleKey(role) {
  if (role === 'TEACHER') return 'instructor';
  if (role === 'STUDENT') return 'student';
  return 'other';
}

export function conversationParticipants(conversation) {
  const list = conversation?.participants || [];
  return [list[0] || null, list[1] || null];
}

export function monitorSpeakerSide(message, conversation) {
  const participants = conversation?.participants || [];
  const teacher = participants.find((p) => p.role === 'TEACHER');
  const student = participants.find((p) => p.role === 'STUDENT');
  const senderId = message?.senderId != null ? String(message.senderId) : '';

  if (teacher && String(teacher.id) === senderId) return 'right';
  if (student && String(student.id) === senderId) return 'left';
  if (participants[1] && String(participants[1].id) === senderId) return 'right';
  return 'left';
}

export function adminChatSearchFromParams(searchParams) {
  const raw = searchParams?.get?.('q') ?? '';
  return String(raw).trim();
}
