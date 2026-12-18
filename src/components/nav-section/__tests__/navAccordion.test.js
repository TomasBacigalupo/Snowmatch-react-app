import {
  findActiveNavKey,
  getNavItemKey,
  toggleExclusiveOpen,
} from '../navAccordion';

const USUARIOS = {
  title: 'usuarios',
  path: '/dashboard/admin/review',
  children: [
    { title: 'review teachers', path: '/dashboard/admin/review' },
    { title: 'review clients', path: '/dashboard/admin/clients' },
  ],
};

const RESERVAS = {
  title: 'reservas',
  path: '/dashboard/admin/bookings',
  children: [
    { title: 'lesson bookings', path: '/dashboard/admin/bookings' },
    { title: 'equipment bookings', path: '/dashboard/admin/bookings/equipos' },
  ],
};

const TODAY = { title: 'today', path: '/dashboard/admin/today' };

const ITEMS = [TODAY, USUARIOS, RESERVAS];

describe('toggleExclusiveOpen', () => {
  it('opens the clicked section and closes the previous one', () => {
    const usuariosKey = getNavItemKey(USUARIOS);
    const reservasKey = getNavItemKey(RESERVAS);

    expect(toggleExclusiveOpen(reservasKey, usuariosKey)).toBe(usuariosKey);
  });

  it('collapses the open section when it is clicked again', () => {
    const reservasKey = getNavItemKey(RESERVAS);

    expect(toggleExclusiveOpen(reservasKey, reservasKey)).toBeNull();
  });
});

describe('findActiveNavKey', () => {
  it('returns the parent of the current nested route', () => {
    expect(findActiveNavKey(ITEMS, '/dashboard/admin/bookings/equipos')).toBe(getNavItemKey(RESERVAS));
    expect(findActiveNavKey(ITEMS, '/dashboard/admin/clients')).toBe(getNavItemKey(USUARIOS));
  });

  it('returns null on a top-level leaf so no section stays expanded', () => {
    expect(findActiveNavKey(ITEMS, '/dashboard/admin/today')).toBeNull();
  });
});
