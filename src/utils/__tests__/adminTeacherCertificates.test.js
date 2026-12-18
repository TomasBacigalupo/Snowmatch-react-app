import {
  certificateBelongsToTeacher,
  certificateStateColor,
  certificateStateKey,
  certificateTitle,
  certificatesForTeacher,
  mergeTeacherDetails,
  teacherIdOf,
} from '../adminTeacherCertificates';

describe('adminTeacherCertificates helpers', () => {
  const submissions = [
    {
      id: 1,
      userId: 10,
      instructor: { id: 10, name: 'Ana' },
      requirement: { name: 'AADIDESS', resort: 'CERRO_CATEDRAL' },
      state: 'VERIFIED',
    },
    {
      id: 2,
      userId: 22,
      instructor: { id: 22, name: 'Luis' },
      requirement: { name: 'PSIA', resort: 'CHAPELCO' },
      fileName: 'psia.pdf',
      state: 'NEEDS_VERIFICATION',
    },
    {
      id: 3,
      instructor: { id: '10' },
      fileName: 'extra.jpg',
      state: 'REJECTED',
    },
  ];

  it('reads a teacher id from id or userId', () => {
    expect(teacherIdOf({ id: 10 })).toBe('10');
    expect(teacherIdOf({ userId: 7 })).toBe('7');
    expect(teacherIdOf({})).toBeNull();
  });

  it('keeps only certificates for the selected teacher', () => {
    expect(certificatesForTeacher(submissions, 10).map((row) => row.id)).toEqual([1, 3]);
    expect(certificatesForTeacher(submissions, '22').map((row) => row.id)).toEqual([2]);
    expect(certificatesForTeacher(submissions, null)).toEqual([]);
    expect(certificateBelongsToTeacher(submissions[0], 10)).toBe(true);
    expect(certificateBelongsToTeacher(submissions[1], 10)).toBe(false);
  });

  it('maps certificate state, color, and title', () => {
    expect(certificateStateKey('VERIFIED')).toBe('verified');
    expect(certificateStateKey('NEEDS_VERIFICATION')).toBe('pending');
    expect(certificateStateKey('REJECTED')).toBe('rejected');
    expect(certificateStateKey('OTHER')).toBe('unknown');
    expect(certificateStateColor('VERIFIED')).toBe('success');
    expect(certificateStateColor('NEEDS_VERIFICATION')).toBe('warning');
    expect(certificateTitle(submissions[0])).toBe('AADIDESS');
    expect(certificateTitle(submissions[1])).toBe('PSIA');
    expect(certificateTitle(submissions[2])).toBe('extra.jpg');
  });

  it('merges chat participant data with the admin teacher profile', () => {
    expect(
      mergeTeacherDetails(
        { id: 10, name: 'Ana', avatarUrl: 'https://cdn/a.jpg' },
        { id: 10, lastname: 'Pérez', imageLink: 'https://cdn/profile.jpg', level: 3 }
      )
    ).toMatchObject({
      id: 10,
      name: 'Ana',
      lastname: 'Pérez',
      imageLink: 'https://cdn/profile.jpg',
      level: 3,
    });
  });
});
