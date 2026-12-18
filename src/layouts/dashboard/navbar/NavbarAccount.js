import PropTypes from 'prop-types';
// @mui
import { styled } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
// hooks
import useAuth from '../../../hooks/useAuth';
// components
import MyAvatar from '../../../components/MyAvatar';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  minWidth: 0,
  padding: theme.spacing(1, 1.25),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
}));

// ----------------------------------------------------------------------

function getDisplayName(user) {
  return [user?.name, user?.lastname || user?.lastName].filter(Boolean).join(' ').trim();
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
        }),
      }}
    >
      <MyAvatar sx={{ width: 40, height: 40, flexShrink: 0 }} />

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

  return <AccountIdentity isCollapse={isCollapse} user={user} />;
}
