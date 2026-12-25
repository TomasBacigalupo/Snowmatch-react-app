export function rentalAdminHomePath() {
  return '/dashboard/rental/mostrador';
}

export function isRentalAdminPath(pathname) {
  return pathname === '/dashboard/rental' || pathname.startsWith('/dashboard/rental/');
}
