import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
// @mui
import { styled, useTheme } from '@mui/material/styles';
import { Box, Stack, Drawer } from '@mui/material';
// hooks
import useResponsive from '../../../hooks/useResponsive';
import useCollapseDrawer from '../../../hooks/useCollapseDrawer';
import useOffSetTop from '../../../hooks/useOffSetTop';
// utils
import cssStyles from '../../../utils/cssStyles';
// config
import { NAVBAR, HEADER } from '../../../config';
// components
import Logo from '../../../components/Logo';
import Scrollbar from '../../../components/Scrollbar';
import { NavSectionVertical } from '../../../components/nav-section';
//
import navConfig from './NavConfig';
import navConfigGuest from './NavConfigGuest';
import NavbarDocs from './NavbarDocs';
import NavbarAccount from './NavbarAccount';
import CollapseButton from './CollapseButton';
import useAuth from 'src/hooks/useAuth';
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

const NavbarStyle = styled(Box)(({ theme, isoffset }) => ({
  transition: theme.transitions.create(['padding-top'], {
    duration: theme.transitions.duration.shorter,
  }),
  paddingTop: isoffset === 'true' ? 'env(safe-area-inset-top)' : 'calc(env(safe-area-inset-top) + 48px)',
}));

// ----------------------------------------------------------------------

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

NavbarVerticalWithSearch.propTypes = {
  isOpenSidebar: PropTypes.bool,
  onCloseSidebar: PropTypes.func,
  isGuest: PropTypes.bool,
};

export default function NavbarVerticalWithSearch({ isOpenSidebar, onCloseSidebar, isGuest, isAdmin }) {
  const theme = useTheme();
  const isOffset = useOffSetTop(HEADER.MAIN_DESKTOP_HEIGHT);
  const { pathname } = useLocation();
  const isDesktop = useResponsive('up', 'lg');
  const { filters } = useSelector((state) => { return state.teachers })
  const { resort } = filters

  const { isCollapse, collapseClick, collapseHover, onToggleCollapse, onHoverEnter, onHoverLeave } =
    useCollapseDrawer();

  const config = isGuest ? resort === "Cerro Catedral" ? navConfigGuestCatedral :navConfigGuest : navConfig;

  useEffect(() => {
    if (isOpenSidebar) {
      onCloseSidebar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      sx={{
        height: 1,
        '& .simplebar-content': { height: 1, display: 'flex', flexDirection: 'column' },
      }}
    >
      <NavbarStyle isoffset={isOffset.toString()}>
        <Stack
          spacing={3}
          sx={{
            pb: 2,
            px: 2.5,
            flexShrink: 0,
            ...(isCollapse && { alignItems: 'center' }),
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            {isDesktop && !isCollapse && (
              <CollapseButton onToggleCollapse={onToggleCollapse} collapseClick={collapseClick} />
            )}
          </Stack>

          <NavbarAccount isCollapse={isCollapse} />
        </Stack>
      </NavbarStyle>

      <NavSectionVertical navConfig={config} isCollapse={isCollapse} />

      <Box sx={{ flexGrow: 1 }} />
    </Scrollbar>
  );

  const user = useAuth()

  useEffect(() => {
    if (user?.user?.role === 'ADMIN') {
        navConfig.push({
          subheader: 'Admin',
          items: [
          {
            title: 'admin',
            path: PATH_DASHBOARD.admin.root,
            icon: ICONS.user,
            children: [
              { title: 'review teachers', path: PATH_DASHBOARD.admin.review },
              { title: 'review clients', path: PATH_DASHBOARD.admin.reviewClients },
              { title: 'lesson bookings', path: PATH_DASHBOARD.admin.bookings },
              { title: 'equipment bookings', path: PATH_DASHBOARD.admin.bookingsEquipos },
              { title: 'user chats', path: PATH_DASHBOARD.admin.userChats },
              { title: 'financial dashboard', path: PATH_DASHBOARD.admin.financial },
              { title: 'payouts', path: PATH_DASHBOARD.admin.payouts },
              { title: 'teacher pay rates', path: PATH_DASHBOARD.admin.teacherPayRates },
              { title: 'rental products', path: PATH_DASHBOARD.admin.rental },
              { title: 'rental providers', path: PATH_DASHBOARD.admin.rentalProviders },
              { title: 'group lessons by resort', path: PATH_DASHBOARD.admin.groupLessonResorts },
              { title: 'clinics', path: PATH_DASHBOARD.admin.clinics },
              { title: 'resort admins', path: PATH_DASHBOARD.admin.resortAdmins },
              { title: 'user calendars', path: PATH_DASHBOARD.admin.userCalendars },
            ],
          }]})
    }
    if (user?.user?.role === 'RESORT_ADMIN') {
        navConfig.push({
          items: [
            { title: 'review teachers', path: PATH_DASHBOARD.admin.review, icon: <CastForEducationIcon /> },
            { title: 'user calendars', path: PATH_DASHBOARD.admin.userCalendars, icon: ICONS.calendar },
            { title: 'clients', path: PATH_DASHBOARD.admin.reviewClients, icon: <PeopleIcon /> },
            { title: 'lesson bookings', path: PATH_DASHBOARD.admin.bookings, icon: ICONS.booking },
            { title: 'user chats', path: PATH_DASHBOARD.admin.userChats, icon: ICONS.chat },
            { title: 'rental products', path: PATH_DASHBOARD.admin.rental, icon: ICONS.ecommerce },
            { title: 'group lessons by resort', path: PATH_DASHBOARD.admin.groupLessonResorts, icon: ICONS.calendar },
          ],
        })
    }
  }, [])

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
