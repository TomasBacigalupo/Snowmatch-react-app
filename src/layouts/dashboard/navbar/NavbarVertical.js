import PropTypes from 'prop-types';
import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
// @mui
import { styled, useTheme } from '@mui/material/styles';
import { Box, Stack, Drawer } from '@mui/material';
// hooks
import useResponsive from '../../../hooks/useResponsive';
import useCollapseDrawer from '../../../hooks/useCollapseDrawer';
// utils
import cssStyles from '../../../utils/cssStyles';
// config
import { NAVBAR } from '../../../config';
// components
import Scrollbar from '../../../components/Scrollbar';
import { NavSectionVertical } from '../../../components/nav-section';
//
import navConfig from './NavConfig';
import navConfigGuest from './NavConfigGuest';
import NavbarAccount from './NavbarAccount';
import NavbarBrand from './NavbarBrand';
import NavbarMenuSkeleton from './NavbarMenuSkeleton';
import CollapseButton from './CollapseButton';
import useAuth from 'src/hooks/useAuth';
import { isCerroBayoResortAdmin, isResortAdminNavLoading } from '../../../utils/resortAdminBranding';
import { PATH_DASHBOARD } from '../../../routes/paths';
import SvgIconStyle from '../../../components/SvgIconStyle';
import SchoolIcon from '@mui/icons-material/School';
import CastForEducationIcon from '@mui/icons-material/CastForEducation';
import PeopleIcon from '@mui/icons-material/People';
import { useSelector } from 'react-redux';
import navConfigGuestCatedral from './NavConfigCatedral';
// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  [theme.breakpoints.up('lg')]: {
    flexShrink: 0,
    transition: theme.transitions.create('width', {
      duration: theme.transitions.duration.shorter,
    }),
  },
}));

// ----------------------------------------------------------------------

const ADMIN_HIDDEN_NAV_TITLES = new Set([
  'overview',
  'videoCoach',
  'SnowMatch',
  'clinicas',
  'calendar',
  'school',
  'chat',
]);

const filterNavForAdmin = (navSections) =>
  navSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !ADMIN_HIDDEN_NAV_TITLES.has(item.title)),
    }))
    .filter((section) => section.items.length > 0);

const getIcon = (name) => <SvgIconStyle src={`/icons/${name}.svg`} sx={{ width: 1, height: 1 }} />;

const ICONS = {
  blog: getIcon('ic_blog'),
  cart: getIcon('ic_cart'),
  chat: getIcon('ic_chat'),
  mail: getIcon('ic_mail'),
  user: getIcon('ic_user'),
  kanban: getIcon('ic_kanban'),
  banking: getIcon('ic_banking'),
  booking: getIcon('ic_booking'),
  invoice: getIcon('ic_invoice'),
  calendar: getIcon('ic_calendar'),
  ecommerce: getIcon('ic_ecommerce'),
  analytics: getIcon('ic_analytics'),
  dashboard: getIcon('ic_dashboard'),
  match: getIcon('ic_match')
};

const ADMIN_NAV_ITEMS = [
  { title: 'overview', path: PATH_DASHBOARD.general.app, icon: ICONS.dashboard },
  { title: 'today', path: PATH_DASHBOARD.admin.today, icon: ICONS.calendar },
  {
    title: 'usuarios',
    path: PATH_DASHBOARD.admin.review,
    icon: ICONS.user,
    children: [
      { title: 'review teachers', path: PATH_DASHBOARD.admin.review },
      { title: 'review clients', path: PATH_DASHBOARD.admin.reviewClients },
      { title: 'resort certificates', path: PATH_DASHBOARD.admin.resortCertificates },
      { title: 'user chats', path: PATH_DASHBOARD.admin.userChats },
    ],
  },
  {
    title: 'reservas',
    path: PATH_DASHBOARD.admin.bookings,
    icon: ICONS.booking,
    children: [
      { title: 'lesson bookings', path: PATH_DASHBOARD.admin.bookings },
      { title: 'equipment bookings', path: PATH_DASHBOARD.admin.bookingsEquipos },
    ],
  },
  {
    title: 'productos',
    path: PATH_DASHBOARD.admin.rental,
    icon: ICONS.ecommerce,
    children: [
      { title: 'rental products', path: PATH_DASHBOARD.admin.rental },
      { title: 'group lessons by resort', path: PATH_DASHBOARD.admin.groupLessonResorts },
      { title: 'clinics', path: PATH_DASHBOARD.admin.clinics },
    ],
  },
  {
    title: 'proveedores',
    path: PATH_DASHBOARD.admin.agencies,
    icon: ICONS.user,
    children: [
      { title: 'agencies', path: PATH_DASHBOARD.admin.agencies },
      { title: 'rental providers', path: PATH_DASHBOARD.admin.rentalProviders },
    ],
  },
  {
    title: 'escuela',
    path: PATH_DASHBOARD.admin.schoolMembers,
    icon: <SchoolIcon />,
    children: [
      { title: 'school member lessons', path: PATH_DASHBOARD.admin.schoolMemberLessons },
      { title: 'school members', path: PATH_DASHBOARD.admin.schoolMembers },
      { title: 'user calendars', path: PATH_DASHBOARD.admin.userCalendars },
    ],
  },
  { title: 'broadcast lesson', path: PATH_DASHBOARD.admin.broadcastLesson, icon: ICONS.mail },
  {
    title: 'finanzas',
    path: PATH_DASHBOARD.admin.financial,
    icon: ICONS.banking,
    children: [
      { title: 'payouts', path: PATH_DASHBOARD.admin.payouts },
      { title: 'teacher pay rates', path: PATH_DASHBOARD.admin.teacherPayRates },
      { title: 'pricing', path: PATH_DASHBOARD.admin.pricing },
      { title: 'financial dashboard', path: PATH_DASHBOARD.admin.financial },
    ],
  },
  { title: 'resort admins', path: PATH_DASHBOARD.admin.resortAdmins, icon: ICONS.user },
];

const RESORT_ADMIN_NAV_ITEMS = [
  { title: 'dashboard', path: PATH_DASHBOARD.admin.dashboard, icon: ICONS.analytics },
  { title: 'review teachers', path: PATH_DASHBOARD.admin.review, icon: <CastForEducationIcon /> },
  { title: 'user calendars', path: PATH_DASHBOARD.admin.userCalendars, icon: ICONS.calendar },
  { title: 'clients', path: PATH_DASHBOARD.admin.reviewClients, icon: <PeopleIcon /> },
  { title: 'lesson bookings', path: PATH_DASHBOARD.admin.bookings, icon: ICONS.booking },
  { title: 'user chats', path: PATH_DASHBOARD.admin.userChats, icon: ICONS.chat },
  { title: 'rental products', path: PATH_DASHBOARD.admin.rental, icon: ICONS.ecommerce },
  { title: 'group lessons by resort', path: PATH_DASHBOARD.admin.groupLessonResorts, icon: ICONS.calendar },
  { title: 'pricing', path: PATH_DASHBOARD.admin.pricing, icon: ICONS.invoice },
];

NavbarVertical.propTypes = {
  isOpenSidebar: PropTypes.bool,
  onCloseSidebar: PropTypes.func,
  isGuest: PropTypes.bool,
};

export default function NavbarVertical({ isOpenSidebar, onCloseSidebar, isGuest, isAdmin }) {
  const theme = useTheme();

  const { pathname } = useLocation();

  const isDesktop = useResponsive('up', 'lg');
  //check if catedral
  const { filters } = useSelector((state) => { return state.teachers })
  const { resort } = filters



  const { isCollapse, collapseClick, collapseHover, onToggleCollapse, onHoverEnter, onHoverLeave } =
    useCollapseDrawer();

  useEffect(() => {
    if (isOpenSidebar) {
      onCloseSidebar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const { user: authUser, isInitialized } = useAuth();
  const userRole = authUser?.role;
  const navLoading = isResortAdminNavLoading({ isInitialized, user: authUser });
  const showCerroBayoNavSkeleton = navLoading && isCerroBayoResortAdmin(authUser);

  const config = useMemo(() => {
    const base = isGuest
      ? (resort === 'Cerro Catedral' ? navConfigGuestCatedral : navConfigGuest)
      : navConfig;

    if (userRole === 'ADMIN') {
      const adminBase = filterNavForAdmin(base);
      return [...adminBase, {
        items: ADMIN_NAV_ITEMS,
      }];
    }

    if (userRole === 'RESORT_ADMIN') {
      return [{
        items: RESORT_ADMIN_NAV_ITEMS,
      }];
    }

    return base;
  }, [isGuest, resort, userRole]);

  const renderContent = (
    <Scrollbar
      sx={{
        height: 1,
        '& .simplebar-content': { height: 1, display: 'flex', flexDirection: 'column' },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          pt: { xs: 'env(safe-area-inset-top)', lg: 2 },
          pb: 2,
          px: 2.5,
          flexShrink: 0,
          ...(isCollapse && {
            px: 0,
            justifyContent: 'center',
          }),
        }}
      >
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            ...(isCollapse && { flex: 'unset', display: 'flex', justifyContent: 'center' }),
          }}
        >
          <NavbarBrand isCollapse={isCollapse} />
        </Box>
      </Stack>

      {showCerroBayoNavSkeleton ? (
        <NavbarMenuSkeleton count={RESORT_ADMIN_NAV_ITEMS.length} isCollapse={isCollapse} />
      ) : (
        <NavSectionVertical navConfig={config} isCollapse={isCollapse} />
      )}

      <Box sx={{ flexGrow: 1 }} />

      {authUser && (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            px: 2,
            pb: 2.5,
            pt: 1,
            flexShrink: 0,
            ...(isCollapse && {
              px: 0,
              justifyContent: 'center',
            }),
          }}
        >
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              ...(isCollapse && { flex: 'unset', display: 'flex', justifyContent: 'center' }),
            }}
          >
            <NavbarAccount isCollapse={isCollapse} />
          </Box>
          {isDesktop && !isCollapse && (
            <CollapseButton onToggleCollapse={onToggleCollapse} collapseClick={collapseClick} />
          )}
        </Stack>
      )}
    </Scrollbar>
  );

  return (
    <RootStyle
      sx={{
        width: {
          lg: isCollapse ? NAVBAR.DASHBOARD_COLLAPSE_WIDTH : NAVBAR.DASHBOARD_WIDTH,
        },
        ...(collapseClick && {
          position: 'absolute',
        }),
      }}
    >
      {!isDesktop && (
        <Drawer open={isOpenSidebar} onClose={onCloseSidebar} PaperProps={{ sx: { width: NAVBAR.DASHBOARD_WIDTH } }}>
          {renderContent}
        </Drawer>
      )}

      {isDesktop && (
        <Drawer
          open
          variant="persistent"
          onMouseEnter={onHoverEnter}
          onMouseLeave={onHoverLeave}
          PaperProps={{
            sx: {
              width: NAVBAR.DASHBOARD_WIDTH,
              borderRightStyle: 'dashed',
              bgcolor: 'background.default',
              transition: (theme) =>
                theme.transitions.create('width', {
                  duration: theme.transitions.duration.standard,
                }),
              ...(isCollapse && {
                width: NAVBAR.DASHBOARD_COLLAPSE_WIDTH,
              }),
              ...(collapseHover && {
                ...cssStyles(theme).bgBlur(),
                boxShadow: (theme) => theme.customShadows.z24,
              }),
            },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </RootStyle>
  );
}
