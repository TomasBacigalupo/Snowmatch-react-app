import { defaultResortAdminResort, getResortAdminDisplayName, resortAdminErrorMessage } from '../resortAdmins';

describe('resortAdmins helpers', () => {
  it('builds a display name from name, lastname, or email', () => {
    expect(getResortAdminDisplayName({ name: 'Escuela', lastname: 'Bayo', email: 'a@b.c' })).toBe(
      'Escuela Bayo'
    );
    expect(getResortAdminDisplayName({ email: 'escuela1500@cerrobayo.com.ar' })).toBe(
      'escuela1500@cerrobayo.com.ar'
    );
    expect(getResortAdminDisplayName(null)).toBe('—');
  });

  it('defaults the assign-resort picker to the current managed resort', () => {
    expect(defaultResortAdminResort({ managedResort: 'CERRO_BAYO' })).toBe('CERRO_BAYO');
    expect(defaultResortAdminResort({ managedResort: '' })).toBe('CERRO_BAYO');
    expect(defaultResortAdminResort(null)).toBe('CERRO_BAYO');
  });

  it('normalizes API error payloads', () => {
    expect(resortAdminErrorMessage('User already exists')).toBe('User already exists');
    expect(resortAdminErrorMessage({ message: 'Invalid resort' })).toBe('Invalid resort');
    expect(resortAdminErrorMessage(null)).toBe('');
  });
});
