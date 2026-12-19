import {
  canDeleteTeacherNote,
  canEditTeacherNote,
  canManageTeacherNotes,
  teacherNoteAuthorName,
} from '../adminTeacherNotes';

describe('adminTeacherNotes helpers', () => {
  it('allows platform admins and school admins to manage notes', () => {
    expect(canManageTeacherNotes('ADMIN')).toBe(true);
    expect(canManageTeacherNotes('SCHOOL_ADMIN')).toBe(true);
    expect(canManageTeacherNotes('TEACHER')).toBe(false);
    expect(canManageTeacherNotes('RESORT_ADMIN')).toBe(false);
  });

  it('lets only the author edit a note', () => {
    const note = { createdByUserId: 88 };
    expect(canEditTeacherNote(note, 88)).toBe(true);
    expect(canEditTeacherNote(note, 1)).toBe(false);
  });

  it('lets the author or a platform admin delete a note', () => {
    const note = { createdByUserId: 88 };
    expect(canDeleteTeacherNote(note, { userId: 88, role: 'SCHOOL_ADMIN' })).toBe(true);
    expect(canDeleteTeacherNote(note, { userId: 1, role: 'ADMIN' })).toBe(true);
    expect(canDeleteTeacherNote(note, { userId: 99, role: 'SCHOOL_ADMIN' })).toBe(false);
  });

  it('builds the author display name', () => {
    expect(
      teacherNoteAuthorName({ createdBy: { name: 'Lucia', lastname: 'Gomez', email: 'lucia@example.com' } })
    ).toBe('Lucia Gomez');
    expect(teacherNoteAuthorName({ createdBy: { email: 'admin@snowmatch.pro' } })).toBe(
      'admin@snowmatch.pro'
    );
  });
});
