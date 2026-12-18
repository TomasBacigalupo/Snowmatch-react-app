const STUDENT_LEVEL_FALLBACKS = {
  FIRST_TIME: 'Primera vez',
  NEVER_EVER: 'Nunca',
  BEGINNER: 'Principiante',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
  EXPERT: 'Experto',
};

export function formatStudentLevelLabel(level, translate) {
  if (!level) return null;
  const keys = [
    `school.clients.form.${level}`,
    `adminBookings.editModal.clientLevelOptions.${level}`,
  ];
  if (typeof translate === 'function') {
    for (const key of keys) {
      const translated = translate(key);
      if (translated && translated !== key) return translated;
    }
  }
  return STUDENT_LEVEL_FALLBACKS[level] || String(level);
}
