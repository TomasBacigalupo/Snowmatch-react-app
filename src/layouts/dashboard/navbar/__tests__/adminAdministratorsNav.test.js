import { PATH_DASHBOARD } from '../../../../routes/paths';
import { ADMIN_ADMINISTRATORS_NAV } from '../adminAdministratorsNav';
import de from '../../../../locales/de.json';
import en from '../../../../locales/en.json';
import es from '../../../../locales/es.json';
import fr from '../../../../locales/fr.json';
import pt from '../../../../locales/pt.json';

describe('admin administrators nav', () => {
  it('groups agency, school, and rental admins under one Administradores parent', () => {
    expect(ADMIN_ADMINISTRATORS_NAV.title).toBe('administradores');
    expect(ADMIN_ADMINISTRATORS_NAV.path).toBe(PATH_DASHBOARD.admin.agencyAdmins);
    expect(ADMIN_ADMINISTRATORS_NAV.children.map((child) => child.title)).toEqual([
      'agency admins',
      'resort admins',
      'rental admins',
    ]);
    expect(ADMIN_ADMINISTRATORS_NAV.children.map((child) => child.path)).toEqual([
      PATH_DASHBOARD.admin.agencyAdmins,
      PATH_DASHBOARD.admin.resortAdmins,
      PATH_DASHBOARD.admin.rentalAdmins,
    ]);
  });

  it('labels the collapsed parent Administradores with Agencias, Escuelas, and Rental inside', () => {
    expect(es.menu.administradores).toBe('Administradores');
    expect(es.menu['agency admins']).toBe('Agencias');
    expect(es.menu['resort admins']).toBe('Escuelas');
    expect(es.menu['rental admins']).toBe('Rental');

    expect(en.menu.administradores).toBe('Administrators');
    expect(en.menu['agency admins']).toBe('Agencies');
    expect(en.menu['resort admins']).toBe('Schools');
    expect(en.menu['rental admins']).toBe('Rental');

    expect(pt.menu.administradores).toBe('Administradores');
    expect(pt.menu['agency admins']).toBe('Agências');
    expect(pt.menu['resort admins']).toBe('Escolas');
    expect(pt.menu['rental admins']).toBe('Rental');

    expect(fr.menu.administradores).toBe('Administrateurs');
    expect(fr.menu['agency admins']).toBe('Agences');
    expect(fr.menu['resort admins']).toBe('Écoles');
    expect(fr.menu['rental admins']).toBe('Location');

    expect(de.menu.administradores).toBe('Administratoren');
    expect(de.menu['agency admins']).toBe('Agenturen');
    expect(de.menu['resort admins']).toBe('Schulen');
    expect(de.menu['rental admins']).toBe('Verleih');
  });
});
