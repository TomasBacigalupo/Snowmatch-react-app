import { PATH_DASHBOARD } from '../../../routes/paths';

export const ADMIN_ADMINISTRATORS_NAV = {
  title: 'administradores',
  path: PATH_DASHBOARD.admin.agencyAdmins,
  children: [
    { title: 'agency admins', path: PATH_DASHBOARD.admin.agencyAdmins },
    { title: 'resort admins', path: PATH_DASHBOARD.admin.resortAdmins },
    { title: 'rental admins', path: PATH_DASHBOARD.admin.rentalAdmins },
  ],
};
