import { isGearRentalBooking } from '../adminGearRentalBooking';
import { PATH_DASHBOARD } from '../../routes/paths';

describe('isGearRentalBooking', () => {
  it('accepts gear-only bookings and lesson bookings that include equipment', () => {
    expect(isGearRentalBooking({ id: 12, type: 'GEAR_ONLY' })).toBe(true);
    expect(isGearRentalBooking({ id: 13, type: 'ASSIGNED', includesEquipments: true })).toBe(true);
  });

  it('rejects missing bookings and lesson bookings without equipment', () => {
    expect(isGearRentalBooking(null)).toBe(false);
    expect(isGearRentalBooking({ type: 'GEAR_ONLY' })).toBe(false);
    expect(isGearRentalBooking({ id: 14, type: 'ASSIGNED' })).toBe(false);
  });
});

describe('PATH_DASHBOARD.admin.bookingsEquiposDetail', () => {
  it('builds the rental detail path', () => {
    expect(PATH_DASHBOARD.admin.bookingsEquiposDetail(42)).toBe(
      '/dashboard/admin/bookings/equipos/42',
    );
  });
});
