import {
  defaultRentalAdminProviderId,
  getRentalAdminDisplayName,
  isRentalAdminPath,
  rentalAdminErrorMessage,
  rentalAdminHomePath,
  rentalAdminProviderLabel,
} from '../rentalAdmins';

describe('rental admin paths', () => {
  it('homes on the walk-in counter', () => {
    expect(rentalAdminHomePath()).toBe('/dashboard/rental/mostrador');
  });

  it('allows rental shop routes only', () => {
    expect(isRentalAdminPath('/dashboard/rental/mostrador')).toBe(true);
    expect(isRentalAdminPath('/dashboard/admin/bookings')).toBe(false);
  });
});

describe('rental admin management helpers', () => {
  it('builds a display name from name, lastname, or email', () => {
    expect(getRentalAdminDisplayName({ name: 'Nora', lastname: 'Paz', email: 'a@b.c' })).toBe(
      'Nora Paz'
    );
    expect(getRentalAdminDisplayName({ email: 'mostrador@shop.example' })).toBe(
      'mostrador@shop.example'
    );
    expect(getRentalAdminDisplayName(null)).toBe('—');
  });

  it('labels a shop from the providers list', () => {
    expect(
      rentalAdminProviderLabel([{ id: 'shop-a', name: 'Catedral Rental' }], 'shop-a')
    ).toBe('Catedral Rental');
    expect(rentalAdminProviderLabel([], 'shop-a')).toBe('shop-a');
    expect(rentalAdminProviderLabel([], null)).toBe('—');
  });

  it('defaults the assign-shop picker to the current managed provider', () => {
    expect(defaultRentalAdminProviderId({ managedRentalProviderId: 'shop-a' }, 'shop-b')).toBe(
      'shop-a'
    );
    expect(defaultRentalAdminProviderId({ managedRentalProviderId: '' }, 'shop-b')).toBe('shop-b');
    expect(defaultRentalAdminProviderId(null, 'shop-b')).toBe('shop-b');
  });

  it('normalizes API error payloads', () => {
    expect(rentalAdminErrorMessage('User already exists')).toBe('User already exists');
    expect(rentalAdminErrorMessage({ message: 'Shop not found' })).toBe('Shop not found');
    expect(rentalAdminErrorMessage(null)).toBe('');
  });
});
