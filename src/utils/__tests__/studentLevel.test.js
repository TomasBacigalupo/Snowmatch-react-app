import { formatStudentLevelLabel } from '../studentLevel';

describe('formatStudentLevelLabel', () => {
  const translate = (key) => {
    const dict = {
      'school.clients.form.BEGINNER': 'Principiante',
      'school.clients.form.INTERMEDIATE': 'Intermedio',
      'adminBookings.editModal.clientLevelOptions.EXPERT': 'Especialista',
    };
    return dict[key] || key;
  };

  it('returns null when the client has no level', () => {
    expect(formatStudentLevelLabel(null, translate)).toBeNull();
    expect(formatStudentLevelLabel('', translate)).toBeNull();
    expect(formatStudentLevelLabel(undefined, translate)).toBeNull();
  });

  it('translates known ski levels', () => {
    expect(formatStudentLevelLabel('BEGINNER', translate)).toBe('Principiante');
    expect(formatStudentLevelLabel('INTERMEDIATE', translate)).toBe('Intermedio');
  });

  it('falls back to booking level labels when school form keys are missing', () => {
    expect(formatStudentLevelLabel('EXPERT', translate)).toBe('Especialista');
  });

  it('uses Spanish fallbacks when translations are unavailable', () => {
    expect(formatStudentLevelLabel('ADVANCED')).toBe('Avanzado');
    expect(formatStudentLevelLabel('FIRST_TIME', translate)).toBe('Primera vez');
  });

  it('returns the raw value for unknown levels', () => {
    expect(formatStudentLevelLabel('CUSTOM', translate)).toBe('CUSTOM');
  });
});
