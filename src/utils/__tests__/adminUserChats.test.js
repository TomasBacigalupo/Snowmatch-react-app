import { mergeBookingsById } from '../adminUserChatBookings';
import {
  conversationActivityLabel,
  conversationIdOf,
  conversationPreviewText,
  monitorSpeakerSide,
  participantAvatarSrc,
  participantDisplayName,
  participantRoleKey,
  parseAdminChatDate,
} from '../adminUserChats';

const t = (key) => {
  const dict = {
    'adminUserChats.photoPreview': 'Foto',
    'adminUserChats.noMessages': 'Sin mensajes',
  };
  return dict[key] || key;
};

describe('adminUserChats helpers', () => {
  it('builds a display name from name, lastname, email, or id', () => {
    expect(participantDisplayName({ name: 'Ana', lastname: 'Pérez' })).toBe('Ana Pérez');
    expect(participantDisplayName({ name: 'Ana', lastName: 'Pérez' })).toBe('Ana Pérez');
    expect(participantDisplayName({ email: 'ana@example.com' })).toBe('ana@example.com');
    expect(participantDisplayName({ id: 12 })).toBe('12');
    expect(participantDisplayName(null)).toBe('—');
  });

  it('resolves avatar from avatarUrl, avatar, or imageLink', () => {
    expect(participantAvatarSrc({ avatarUrl: 'https://cdn/a.jpg' })).toBe('https://cdn/a.jpg');
    expect(participantAvatarSrc({ avatar: 'https://cdn/b.jpg' })).toBe('https://cdn/b.jpg');
    expect(participantAvatarSrc({ imageLink: 'https://cdn/c.jpg' })).toBe('https://cdn/c.jpg');
    expect(participantAvatarSrc({})).toBeUndefined();
  });

  it('reads conversation id from conversationId or id', () => {
    expect(conversationIdOf({ conversationId: 9, id: '9' })).toBe('9');
    expect(conversationIdOf({ id: 4 })).toBe('4');
    expect(conversationIdOf({})).toBeNull();
  });

  it('previews the last text or photo message', () => {
    expect(conversationPreviewText({ messages: [] }, t)).toBe('Sin mensajes');
    expect(
      conversationPreviewText({ messages: [{ contentType: 'image', body: 'https://img' }] }, t),
    ).toBe('Foto');
    expect(conversationPreviewText({ messages: [{ body: 'Nos vemos' }] }, t)).toBe('Nos vemos');
  });

  it('parses timestamps without timezone as UTC', () => {
    const date = parseAdminChatDate('2026-07-01T12:00:00');
    expect(date.toISOString()).toBe('2026-07-01T12:00:00.000Z');
    expect(conversationActivityLabel({ createdAt: null })).toBe('—');
  });

  it('maps roles and monitor speaker sides', () => {
    expect(participantRoleKey('TEACHER')).toBe('instructor');
    expect(participantRoleKey('STUDENT')).toBe('student');
    expect(participantRoleKey('ADMIN')).toBe('other');

    const conversation = {
      participants: [
        { id: '1', role: 'STUDENT' },
        { id: '2', role: 'TEACHER' },
      ],
    };
    expect(monitorSpeakerSide({ senderId: '2' }, conversation)).toBe('right');
    expect(monitorSpeakerSide({ senderId: '1' }, conversation)).toBe('left');
  });

  it('dedupes shared bookings and sorts newest first', () => {
    expect(mergeBookingsById([{ id: 2 }, { id: 9 }, { id: 2 }, { id: null }])).toEqual([
      { id: 9 },
      { id: 2 },
    ]);
  });
});
