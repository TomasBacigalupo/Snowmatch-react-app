import {
  agencyAdminErrorMessage,
  agencyAdminHomePath,
  getAgencyAdminDisplayName,
  isAgencyAdminPath,
} from '../agencyAdmins';

describe('agencyAdmins helpers', () => {
  it('builds a display name from name, lastname, or email', () => {
    expect(getAgencyAdminDisplayName({ name: 'Mora', lastname: 'Diaz', email: 'a@b.c' })).toBe(
      'Mora Diaz'
    );
    expect(getAgencyAdminDisplayName({ email: 'ops@andes.example' })).toBe('ops@andes.example');
    expect(getAgencyAdminDisplayName(null)).toBe('—');
  });

  it('builds the agency admin landing path from managedAgencyId', () => {
    expect(agencyAdminHomePath({ managedAgencyId: 12 })).toBe('/dashboard/admin/agencies/12');
    expect(agencyAdminHomePath({ managedAgencyId: null })).toBe('/access-denied');
    expect(isAgencyAdminPath('/dashboard/admin/agencies/12', { managedAgencyId: 12 })).toBe(true);
    expect(isAgencyAdminPath('/dashboard/admin/agencies/13', { managedAgencyId: 12 })).toBe(false);
  });

  it('normalizes API error payloads', () => {
    expect(agencyAdminErrorMessage('User already exists')).toBe('User already exists');
    expect(agencyAdminErrorMessage({ message: 'Invalid agency' })).toBe('Invalid agency');
    expect(agencyAdminErrorMessage(null)).toBe('');
  });
});
