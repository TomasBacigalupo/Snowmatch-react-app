export const SCHOOL_PLATFORM_COLORS = {
  black: '#000000',
  text: '#0f172a',
  muted: '#64748b',
  border: '#e2e8f0',
  background: '#ffffff',
  lesson: '#2563EB',
  pending: '#CA8A04',
  booking: '#16A34A',
  block: '#DC2626',
};

export const STAGE_BEATS = ['hoy', 'calendario', 'reservas', 'finanzas'];

export const POSSIBILITY_KEYS = [
  'clients',
  'members',
  'chat',
  'broadcast',
  'discounts',
  'clinics',
  'rental',
];

export const isSchoolPlatformLandingPath = (pathname = '') => {
  if (pathname === '/' || pathname === '/index') return true;
  return /^\/(es|en|pt|fr)\/?$/i.test(pathname);
};
