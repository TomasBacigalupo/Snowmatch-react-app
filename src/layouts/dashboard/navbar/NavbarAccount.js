import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { alpha, styled } from '@mui/material/styles';
import { Box, Link, Typography } from '@mui/material';
// hooks
import useAuth from '../../../hooks/useAuth';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// components
import ResortAdminAccountPopover from '../header/ResortAdminAccountPopover';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  minWidth: 0,
  padding: theme.spacing(1, 1.25),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  transition: theme.transitions.create('background-color', {
    duration: theme.transitions.duration.shorter,
  }),
  '&:hover': {
    backgroundColor: alpha(theme.palette.grey[500], 0.08),
  },
}));

const InitialsAvatar = styled('div')(({ theme }) => ({
  width: 40,
  height: 40,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: Number(theme.shape.borderRadius) * 1.25,
  backgroundColor: alpha(theme.palette.success.main, 0.16),
  color: theme.palette.success.darker,
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: 0.4,
  lineHeight: 1,
}));

// ----------------------------------------------------------------------

function getDisplayName(user) {
  return [user?.name, user?.lastname || user?.lastName].filter(Boolean).join(' ').trim();
}

function getInitials(user) {
  const first = (user?.name || '').trim().charAt(0);
  const last = (user?.lastname || user?.lastName || '').trim().charAt(0);
  const initials = `${first}${last}`.toUpperCase();
  if (initials) return initials;
  const emailInitial = (user?.email || '').trim().charAt(0);
  return emailInitial ? emailInitial.toUpperCase() : '?';
}

function AccountIdentity({ isCollapse, user }) {
  const displayName = getDisplayName(user) || user?.email || '';

  return (
    <RootStyle
      sx={{
        ...(isCollapse && {
          bgcolor: 'transparent',
          width: 'auto',
          p: 0,
          justifyContent: 'center',
          '&:hover': { bgcolor: 'transparent' },
        }),
      }}
    >
      <InitialsAvatar>{getInitials(user)}</InitialsAvatar>

      <Box
        sx={{
          ml: 1.5,
          minWidth: 0,
          flexGrow: 1,
          overflow: 'hidden',
          transition: (theme) =>
            theme.transitions.create(['width', 'opacity'], {
              duration: theme.transitions.duration.shorter,
            }),
          ...(isCollapse && {
            ml: 0,
            width: 0,
            flexGrow: 0,
            opacity: 0,
          }),
        }}
      >
        <Typography variant="subtitle2" noWrap sx={{ color: 'text.primary' }}>
          {displayName}
        </Typography>
        {user?.email && (
          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {user.email}
          </Typography>
        )}
      </Box>
    </RootStyle>
  );
}

AccountIdentity.propTypes = {
  isCollapse: PropTypes.bool,
  user: PropTypes.object,
};

// ----------------------------------------------------------------------

NavbarAccount.propTypes = {
  isCollapse: PropTypes.bool,
};

export default function NavbarAccount({ isCollapse }) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  if (user.role === 'RESORT_ADMIN') {
    return (
      <ResortAdminAccountPopover
        popoverAbove
        fullWidth
        sx={{
          p: 0,
          height: 'auto',
          borderRadius: 1.5,
          width: 1,
          justifyContent: 'flex-start',
          textAlign: 'left',
          alignItems: 'stretch',
          ...(isCollapse && { width: 'auto' }),
        }}
        renderTrigger={({ open }) => (
          <Box
            sx={{
              width: 1,
              minWidth: 0,
              ...(isCollapse && { width: 'auto' }),
              ...(open && {
                bgcolor: (theme) => alpha(theme.palette.grey[500], 0.12),
                borderRadius: 1.5,
              }),
            }}
          >
            <AccountIdentity isCollapse={isCollapse} user={user} />
          </Box>
        )}
      />
    );
  }

  return (
    <Link
      underline="none"
      color="inherit"
      component={RouterLink}
      to={PATH_DASHBOARD.user.account}
      sx={{
        display: 'block',
        width: 1,
        minWidth: 0,
        ...(isCollapse && { width: 'auto' }),
      }}
    >
      <AccountIdentity isCollapse={isCollapse} user={user} />
    </Link>
  );
}
