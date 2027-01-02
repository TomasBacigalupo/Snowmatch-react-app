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
import { useSelector } from 'react-redux';
import navConfigGuestCatedral from './NavConfigCatedral';
import NAV_ICONS from './navIcons';
import { ADMIN_ADMINISTRATORS_NAV } from './adminAdministratorsNav';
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

const ADMIN_NAV_ITEMS = [
  { title: 'overview', path: PATH_DASHBOARD.general.app, icon: NAV_ICONS.dashboard },
  { title: 'today', path: PATH_DASHBOARD.admin.today, icon: NAV_ICONS.calendar },
  {
    title: 'usuarios',
    path: PATH_DASHBOARD.admin.review,
    icon: NAV_ICONS.user,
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
    icon: NAV_ICONS.booking,
    children: [
      { title: 'lesson bookings', path: PATH_DASHBOARD.admin.bookings },
      { title: 'equipment bookings', path: PATH_DASHBOARD.admin.bookingsEquipos },
      { title: 'lesson reviews', path: PATH_DASHBOARD.admin.bookingsReviews },
    ],
  },
  {
    title: 'productos',
    path: PATH_DASHBOARD.admin.rental,
    icon: NAV_ICONS.ecommerce,
    children: [
      { title: 'rental products', path: PATH_DASHBOARD.admin.rental },
      { title: 'group lessons by resort', path: PATH_DASHBOARD.admin.groupLessonResorts },
      { title: 'group lesson classes', path: PATH_DASHBOARD.admin.groupLessonClasses },
    ],
  },
  {
    title: 'proveedores',
    path: PATH_DASHBOARD.admin.agencies,
    icon: NAV_ICONS.user,
    children: [
      { title: 'agencies', path: PATH_DASHBOARD.admin.agencies },
      { title: 'rental providers', path: PATH_DASHBOARD.admin.rentalProviders },
    ],
  },
  {
    title: 'rental shop',
    path: PATH_DASHBOARD.rentalShop.counter,
    icon: NAV_ICONS.ecommerce,
    children: [
      { title: 'rental counter', path: PATH_DASHBOARD.rentalShop.counter },
      { title: 'rental bookings', path: PATH_DASHBOARD.rentalShop.rentals },
      { title: 'rental stock', path: PATH_DASHBOARD.rentalShop.stock },
      { title: 'rental prices', path: PATH_DASHBOARD.rentalShop.prices },
      { title: 'rental discounts', path: PATH_DASHBOARD.rentalShop.discounts },
      { title: 'rental settings', path: PATH_DASHBOARD.rentalShop.settings },
    ],
  },
  {
    title: 'escuela',
    path: PATH_DASHBOARD.admin.schoolMembers,
    icon: NAV_ICONS.school,
    children: [
      { title: 'school member lessons', path: PATH_DASHBOARD.admin.schoolMemberLessons },
      { title: 'school members', path: PATH_DASHBOARD.admin.schoolMembers },
      { title: 'user calendars', path: PATH_DASHBOARD.admin.userCalendars },
    ],
  },
  { title: 'broadcast lesson', path: PATH_DASHBOARD.admin.broadcastLesson, icon: NAV_ICONS.mail },
  {
    title: 'finanzas',
    path: PATH_DASHBOARD.admin.financial,
    icon: NAV_ICONS.banking,
    children: [
      { title: 'payouts', path: PATH_DASHBOARD.admin.payouts },
      { title: 'teacher pay rates', path: PATH_DASHBOARD.admin.teacherPayRates },
      { title: 'pricing', path: PATH_DASHBOARD.admin.pricing },
      { title: 'financial dashboard', path: PATH_DASHBOARD.admin.financial },
    ],
  },
  { ...ADMIN_ADMINISTRATORS_NAV, icon: NAV_ICONS.user },
];

const AGENCY_ADMIN_NAV_ITEMS = (agencyPath) => [
  { title: 'mi agencia', path: agencyPath, icon: NAV_ICONS.user },
];

const RENTAL_SHOP_NAV_ITEMS = [
  { title: 'rental counter', path: PATH_DASHBOARD.rentalShop.counter, icon: NAV_ICONS.booking },
  { title: 'rental bookings', path: PATH_DASHBOARD.rentalShop.rentals, icon: NAV_ICONS.calendar },
  { title: 'rental stock', path: PATH_DASHBOARD.rentalShop.stock, icon: NAV_ICONS.ecommerce },
  { title: 'rental prices', path: PATH_DASHBOARD.rentalShop.prices, icon: NAV_ICONS.invoice },
  { title: 'rental discounts', path: PATH_DASHBOARD.rentalShop.discounts, icon: NAV_ICONS.banking },
  { title: 'rental settings', path: PATH_DASHBOARD.rentalShop.settings, icon: NAV_ICONS.user },
];

const RESORT_ADMIN_NAV_ITEMS = [
  { title: 'dashboard', path: PATH_DASHBOARD.admin.dashboard, icon: NAV_ICONS.analytics },
  { title: 'today', path: PATH_DASHBOARD.admin.today, icon: NAV_ICONS.calendar },
  { title: 'review teachers', path: PATH_DASHBOARD.admin.review, icon: NAV_ICONS.reviewTeachers },
  { title: 'user calendars', path: PATH_DASHBOARD.admin.userCalendars, icon: NAV_ICONS.calendar },
  { title: 'clients', path: PATH_DASHBOARD.admin.reviewClients, icon: NAV_ICONS.people },
  { title: 'lesson bookings', path: PATH_DASHBOARD.admin.bookings, icon: NAV_ICONS.booking },
  { title: 'user chats', path: PATH_DASHBOARD.admin.userChats, icon: NAV_ICONS.chat },
  { title: 'rental products', path: PATH_DASHBOARD.admin.rental, icon: NAV_ICONS.ecommerce },
  { title: 'group lessons by resort', path: PATH_DASHBOARD.admin.groupLessonResorts, icon: NAV_ICONS.calendar },
  { title: 'group lesson classes', path: PATH_DASHBOARD.admin.groupLessonClasses, icon: NAV_ICONS.calendar },
  { title: 'pricing', path: PATH_DASHBOARD.admin.pricing, icon: NAV_ICONS.invoice },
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

    if (userRole === 'RENTAL_ADMIN') {
      return [{
        items: RENTAL_SHOP_NAV_ITEMS,
      }];
    }

    if (userRole === 'AGENCY_ADMIN') {
      const agencyId = Number(authUser?.managedAgencyId);
      const agencyPath =
        Number.isFinite(agencyId) && agencyId > 0
          ? PATH_DASHBOARD.admin.agency(agencyId)
          : PATH_DASHBOARD.root;
      return [{
        items: AGENCY_ADMIN_NAV_ITEMS(agencyPath),
      }];
    }

    return base;
  }, [authUser?.managedAgencyId, isGuest, resort, userRole]);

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
          justifyContent: 'center',
          ...(isCollapse && {
            px: 0,
          }),
        }}
      >
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            justifyContent: 'center',
            ...(isCollapse && { flex: 'unset' }),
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
