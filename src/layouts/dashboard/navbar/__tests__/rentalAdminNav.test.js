import { PATH_DASHBOARD } from '../../../../routes/paths';
import es from '../../../../locales/es.json';
import { isRentalAdminPath, rentalAdminHomePath } from '../../../../utils/rentalAdmins';

describe('rental admin nav', () => {
  it('exposes shop counter as the rental admin home', () => {
    expect(PATH_DASHBOARD.rentalShop.counter).toBe('/dashboard/rental/mostrador');
    expect(rentalAdminHomePath()).toBe(PATH_DASHBOARD.rentalShop.counter);
    expect(isRentalAdminPath(PATH_DASHBOARD.rentalShop.stock)).toBe(true);
  });

  it('labels rental shop menu items in Spanish', () => {
    expect(es.menu['rental counter']).toBe('Mostrador');
    expect(es.menu['rental bookings']).toBe('Alquileres');
    expect(es.menu['rental stock']).toBe('Stock');
  });
});
