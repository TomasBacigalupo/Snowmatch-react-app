import { agencyAdminHomePath, isAgencyAdminPath } from './agencyAdmins';
import { isRentalAdminPath, rentalAdminHomePath } from './rentalAdmins';

const TEACHER_PATH_PREFIXES = [
  '/dashboard/calendar',
  '/dashboard/chat',
  '/dashboard/user',
  '/dashboard/school',
  '/dashboard/e-commerce',
  '/dashboard/videoCoach',
  '/dashboard/discounts',
  '/dashboard/products',
];

const RESORT_ADMIN_EXACT_PATHS = new Set([
  '/dashboard/admin/dashboard',
  '/dashboard/admin/today',
  '/dashboard/admin/review',
  '/dashboard/admin/user-calendars',
  '/dashboard/admin/clients',
  '/dashboard/admin/bookings',
  '/dashboard/admin/user-chats',
  '/dashboard/admin/rental',
  '/dashboard/admin/group-lesson-resorts',
  '/dashboard/admin/group-lesson-resorts/new',
  '/dashboard/admin/group-lesson-classes',
  '/dashboard/admin/pricing',
  '/dashboard/user/profile',
  '/dashboard/user/account',
]);

export function normalizePathname(pathname) {
  if (!pathname) return '/';
  const path = String(pathname).split('?')[0];
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path;
}

function matchesPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isTeacherPath(pathname) {
  if (pathname === '/dashboard' || pathname === '/dashboard/app') return true;
  return TEACHER_PATH_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

function isResortAdminPath(pathname) {
  if (RESORT_ADMIN_EXACT_PATHS.has(pathname)) return true;
  if (pathname.startsWith('/dashboard/admin/user-chats/')) return true;
  if (/^\/dashboard\/admin\/group-lesson-resorts\/[^/]+$/.test(pathname)) return true;
  if (/^\/dashboard\/admin\/[^/]+\/(confirm|events)$/.test(pathname)) return true;
  return false;
}

export function roleHomePath(user) {
  const role = user?.role;
  if (role === 'ADMIN') return '/dashboard/app';
  if (role === 'RESORT_ADMIN') return '/dashboard/admin/dashboard';
  if (role === 'RENTAL_ADMIN') return rentalAdminHomePath();
  if (role === 'AGENCY_ADMIN') return agencyAdminHomePath(user);
  if (role === 'TEACHER' || role === 'SCHOOL_ADMIN') return '/dashboard/app';
  return '/';
}

export function canAccessDashboardPath(user, pathname) {
  const path = normalizePathname(pathname);
  if (path !== '/dashboard' && !path.startsWith('/dashboard/')) return true;

  const role = user?.role;
  if (role === 'ADMIN') return path === '/dashboard' || path.startsWith('/dashboard/');
  if (role === 'RESORT_ADMIN') return path === '/dashboard' || isResortAdminPath(path);
  if (role === 'RENTAL_ADMIN') return isRentalAdminPath(path);
  if (role === 'AGENCY_ADMIN') return isAgencyAdminPath(path, user);
  if (role === 'TEACHER' || role === 'SCHOOL_ADMIN') return isTeacherPath(path);
  return false;
}
