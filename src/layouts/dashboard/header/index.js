import PropTypes from 'prop-types';
// @mui
import { styled } from '@mui/material/styles';
import { Box, Stack, AppBar, Toolbar, Typography } from '@mui/material';
// hooks
import useResponsive from '../../../hooks/useResponsive';
import useAuth from '../../../hooks/useAuth';
// utils
import cssStyles from '../../../utils/cssStyles';
// config
import { HEADER, NAVBAR } from '../../../config';
// components
import Logo from '../../../components/Logo';
import Iconify from '../../../components/Iconify';
import { IconButtonAnimate } from '../../../components/animate';
// routes
import { PATH_GUEST, PATH_DASHBOARD } from '../../../routes/paths';
// router
import { useNavigate } from 'react-router-dom';
//
import Searchbar from './Searchbar';
import AccountPopover from './AccountPopover';
import ResortAdminAccountPopover from './ResortAdminAccountPopover';
import LanguagePopover from './LanguagePopover';
import ThemeModeToggle from '../../../components/ThemeModeToggle';
import { HEADER_NAV_ICON_BUTTON_SX, HEADER_NAV_ICON_SIZE } from '../../../components/headerNavIcon';
import ContactsPopover from './ContactsPopover';
import NotificationsPopover from './NotificationsPopover';

// ----------------------------------------------------------------------

const RootStyle = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== 'isCollapse' && prop !== 'verticalLayout',
})(({ isCollapse, verticalLayout, theme }) => ({
  ...cssStyles(theme).bgBlur(),
  boxShadow: 'none',
  height: `calc(env(safe-area-inset-top) + ${HEADER.MOBILE_HEIGHT})`,
  zIndex: theme.zIndex.appBar + 1,
  transition: theme.transitions.create(['width'], {
    duration: theme.transitions.duration.shorter,
  }),
  [theme.breakpoints.up('lg')]: {
    height: HEADER.DASHBOARD_DESKTOP_HEIGHT,
    width: `calc(100% - ${NAVBAR.DASHBOARD_WIDTH + 1}px)`,
    ...(isCollapse && {
      width: `calc(100% - ${NAVBAR.DASHBOARD_COLLAPSE_WIDTH}px)`,
    }),
    ...(verticalLayout && {
      width: '100%',
      height: HEADER.DASHBOARD_DESKTOP_OFFSET_HEIGHT,
      backgroundColor: theme.palette.background.default,
    }),
  },
}));

// ----------------------------------------------------------------------

DashboardHeader.propTypes = {
  onOpenSidebar: PropTypes.func,
  isCollapse: PropTypes.bool,
  verticalLayout: PropTypes.bool,
};

export default function DashboardHeader({ onOpenSidebar, isCollapse = false, verticalLayout = false }) {
  const isDesktop = useResponsive('up', 'lg');
  const { isAuthenticated, isStudent, isTeacher, isResortAdmin, user } = useAuth();
  const navigate = useNavigate();

  const userDisplayName = [user?.name, user?.lastname || user?.lastName].filter(Boolean).join(' ').trim();

  const handleChatClick = () => {
    if (isStudent) {
      navigate(PATH_GUEST.chat);
    } else if (isTeacher) {
      navigate(PATH_DASHBOARD.chat.root);
    }
  };

  return (
    <RootStyle isCollapse={isCollapse} verticalLayout={verticalLayout}>
      <Toolbar
        sx={{
          minHeight: '100% !important',
          px: { xs: 1.5, sm: 2 },
          py: 0,
          paddingTop: 'env(safe-area-inset-top)',
        }}
      >
        {isDesktop && verticalLayout && <Logo sx={{ mr: 2.5 }} />}

        {!isDesktop && (
          <IconButtonAnimate onClick={onOpenSidebar} sx={{ mr: 1, color: 'text.primary' }}>
            <Iconify icon="eva:menu-2-fill" />
          </IconButtonAnimate>
        )}

        {/* <Searchbar /> */}
        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" alignItems="center" spacing={{ xs: 0.5, sm: 1.5 }}>
          <ThemeModeToggle />
          <LanguagePopover />

          {isResortAdmin ? (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle2" noWrap sx={{ color: 'text.primary', maxWidth: 240 }}>
                {userDisplayName || user?.email}
              </Typography>
              <ResortAdminAccountPopover />
            </Stack>
          ) : (
            <>
              <NotificationsPopover />

              {isAuthenticated && (
                <IconButtonAnimate onClick={handleChatClick} sx={HEADER_NAV_ICON_BUTTON_SX}>
                  <Iconify icon="hugeicons:bubble-chat" width={HEADER_NAV_ICON_SIZE} height={HEADER_NAV_ICON_SIZE} />
                </IconButtonAnimate>
              )}

              {/* <ContactsPopover /> */}
              <AccountPopover />
            </>
          )}
        </Stack>
      </Toolbar>
    </RootStyle>
  );
}
