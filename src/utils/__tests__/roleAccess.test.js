import { canAccessDashboardPath, roleHomePath } from '../roleAccess';

describe('roleHomePath', () => {
  it('sends each role to its landing page', () => {
    expect(roleHomePath({ role: 'ADMIN' })).toBe('/dashboard/app');
    expect(roleHomePath({ role: 'RESORT_ADMIN' })).toBe('/dashboard/admin/dashboard');
    expect(roleHomePath({ role: 'RENTAL_ADMIN' })).toBe('/dashboard/rental/mostrador');
    expect(roleHomePath({ role: 'AGENCY_ADMIN', managedAgencyId: 12 })).toBe(
      '/dashboard/admin/agencies/12'
    );
    expect(roleHomePath({ role: 'AGENCY_ADMIN' })).toBe('/access-denied');
    expect(roleHomePath({ role: 'TEACHER' })).toBe('/dashboard/app');
    expect(roleHomePath({ role: 'SCHOOL_ADMIN' })).toBe('/dashboard/app');
    expect(roleHomePath({ role: 'STUDENT' })).toBe('/');
    expect(roleHomePath(null)).toBe('/');
  });
});

describe('canAccessDashboardPath', () => {
  const admin = { role: 'ADMIN' };
  const resortAdmin = { role: 'RESORT_ADMIN' };
  const rentalAdmin = { role: 'RENTAL_ADMIN' };
  const agencyAdmin = { role: 'AGENCY_ADMIN', managedAgencyId: 12 };
  const teacher = { role: 'TEACHER' };
  const schoolAdmin = { role: 'SCHOOL_ADMIN' };
  const student = { role: 'STUDENT' };

  it('lets a platform admin open administrators and leftover dashboard pages', () => {
    expect(canAccessDashboardPath(admin, '/dashboard/admin/agency-admins')).toBe(true);
    expect(canAccessDashboardPath(admin, '/dashboard/admin/rental-admins')).toBe(true);
    expect(canAccessDashboardPath(admin, '/dashboard/admin/resort-admins')).toBe(true);
    expect(canAccessDashboardPath(admin, '/dashboard/rental/mostrador')).toBe(true);
    expect(canAccessDashboardPath(admin, '/dashboard/calendar')).toBe(true);
  });

  it('lets a school admin open desk pages and blocks platform-only pages', () => {
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/today')).toBe(true);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/bookings')).toBe(true);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/42/confirm')).toBe(true);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/user-chats/abc')).toBe(true);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/group-lesson-resorts/9')).toBe(true);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/group-lesson-classes')).toBe(true);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/agency-admins')).toBe(false);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/bookings/equipos')).toBe(false);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/bookings/new')).toBe(false);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/admin/payouts')).toBe(false);
    expect(canAccessDashboardPath(resortAdmin, '/dashboard/rental/mostrador')).toBe(false);
  });

  it('limits rental admins to shop routes', () => {
    expect(canAccessDashboardPath(rentalAdmin, '/dashboard/rental/mostrador')).toBe(true);
    expect(canAccessDashboardPath(rentalAdmin, '/dashboard/rental/stock')).toBe(true);
    expect(canAccessDashboardPath(rentalAdmin, '/dashboard/admin/bookings')).toBe(false);
    expect(canAccessDashboardPath(rentalAdmin, '/dashboard/app')).toBe(false);
  });

  it('limits agency admins to their own agency page', () => {
    expect(canAccessDashboardPath(agencyAdmin, '/dashboard/admin/agencies/12')).toBe(true);
    expect(canAccessDashboardPath(agencyAdmin, '/dashboard/admin/agencies/13')).toBe(false);
    expect(canAccessDashboardPath(agencyAdmin, '/dashboard/admin/agency-admins')).toBe(false);
  });

  it('keeps teachers and leftover school admins on teacher pages', () => {
    expect(canAccessDashboardPath(teacher, '/dashboard/app')).toBe(true);
    expect(canAccessDashboardPath(teacher, '/dashboard/calendar')).toBe(true);
    expect(canAccessDashboardPath(teacher, '/dashboard/user/profile')).toBe(true);
    expect(canAccessDashboardPath(teacher, '/dashboard/admin/today')).toBe(false);
    expect(canAccessDashboardPath(schoolAdmin, '/dashboard/school/teachers')).toBe(true);
    expect(canAccessDashboardPath(schoolAdmin, '/dashboard/admin/review')).toBe(false);
  });

  it('blocks students from dashboard routes', () => {
    expect(canAccessDashboardPath(student, '/dashboard')).toBe(false);
    expect(canAccessDashboardPath(student, '/dashboard/app')).toBe(false);
    expect(canAccessDashboardPath(student, '/dashboard/admin/agency-admins')).toBe(false);
    expect(canAccessDashboardPath(student, '/match/school')).toBe(true);
  });
});
