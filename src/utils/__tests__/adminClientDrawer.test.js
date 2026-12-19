import {
  buildClientDrawerSections,
  clientDrawerDisplayName,
  clientDrawerPhone,
  formatDrawerDate,
  formatHowToLearnLabel,
  formatStudentGoalLabel,
  mergeClientDrawerProfile,
} from '../adminClientDrawer';

const translate = (key) => {
  const dict = {
    'adminClients.drawer.identity': 'Identidad',
    'adminClients.drawer.skiProfile': 'Perfil de ski',
    'adminClients.drawer.studentGoal': 'Objetivo',
    'adminClients.drawer.howToLearn.AI_CHALLENGES': 'IA y challenges',
    'adminClients.summary.source.google': 'Google',
    'school.clients.form.INTERMEDIATE': 'Intermedio',
    'studentStepper.goalStep.options.FIND_INSTRUCTORS.label': 'Encontrar instructores',
  };
  return dict[key] || key;
};

describe('adminClientDrawer helpers', () => {
  it('merges list row with profile and prefers profile fields', () => {
    const merged = mergeClientDrawerProfile(
      { id: 4, name: 'Ana', studentLevel: 'BEGINNER', contacted: true },
      { studentLevel: 'INTERMEDIATE', studentGoal: 'FIND_INSTRUCTORS', signupSource: 'google' }
    );
    expect(merged).toMatchObject({
      id: 4,
      name: 'Ana',
      studentLevel: 'INTERMEDIATE',
      studentGoal: 'FIND_INSTRUCTORS',
      contacted: true,
      signupSource: 'google',
    });
  });

  it('builds identity and ski sections with stored student fields', () => {
    const sections = buildClientDrawerSections(
      {
        id: 44,
        username: 'ana@example.com',
        name: 'Ana',
        lastname: 'Perez',
        email: 'ana@example.com',
        countryCode: '54',
        cellphone: '2944123456',
        studentLevel: 'INTERMEDIATE',
        studentGoal: 'FIND_INSTRUCTORS',
        howToLearn: 'AI_CHALLENGES',
        sports: ['SKI'],
        resortsEnum: ['CERRO_CATEDRAL'],
        languages: ['SPANISH'],
        birth: '1994-05-12',
        gender: 'F',
        signupSource: 'google',
        contacted: true,
        createdAt: '2026-07-01T12:00:00.000Z',
      },
      translate
    );

    const ski = sections.find((section) => section.id === 'ski');
    const identity = sections.find((section) => section.id === 'identity');
    const account = sections.find((section) => section.id === 'account');

    expect(identity.fields.find((field) => field.id === 'birth').value).toBe('12/05/1994');
    expect(identity.fields.map((field) => field.id)).toEqual(
      expect.not.arrayContaining(['username', 'school'])
    );
    expect(account.fields.map((field) => field.id)).toEqual(
      expect.not.arrayContaining(['state', 'isAuthorized', 'proCheckCredits', 'aiCredits', 'stars', 'likes'])
    );
    expect(ski.fields.find((field) => field.id === 'studentLevel').value).toBe('Intermedio');
    expect(ski.fields.find((field) => field.id === 'studentGoal').value).toBe('Encontrar instructores');
    expect(ski.fields.find((field) => field.id === 'howToLearn').value).toBe('IA y challenges');
    expect(ski.fields.find((field) => field.id === 'resorts').value).toContain('Catedral');
    expect(account.fields.find((field) => field.id === 'signupSource').value).toBe('Google');
    expect(clientDrawerDisplayName({ name: 'Ana', lastname: 'Perez' })).toBe('Ana Perez');
    expect(clientDrawerPhone({ countryCode: '54', cellphone: '2944123456' })).toBe('54 2944123456');
    expect(formatDrawerDate('1994-05-12')).toBe('12/05/1994');
    expect(formatStudentGoalLabel('FIND_INSTRUCTORS', translate)).toBe('Encontrar instructores');
    expect(formatHowToLearnLabel('AI_CHALLENGES', translate)).toBe('IA y challenges');
  });
});
