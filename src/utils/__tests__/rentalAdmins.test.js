import { isRentalAdminPath, rentalAdminHomePath } from '../rentalAdmins';

describe('rental admin paths', () => {
  it('homes on the walk-in counter', () => {
    expect(rentalAdminHomePath()).toBe('/dashboard/rental/mostrador');
  });

  it('allows rental shop routes only', () => {
    expect(isRentalAdminPath('/dashboard/rental/mostrador')).toBe(true);
    expect(isRentalAdminPath('/dashboard/admin/bookings')).toBe(false);
  });
});
