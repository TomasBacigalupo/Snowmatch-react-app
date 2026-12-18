import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Box, Divider, Link, Stack, Typography } from '@mui/material';
// hooks
import useAuth from '../../../hooks/useAuth';
import useLocales from '../../../hooks/useLocales';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// utils
import { formatAdminBookingResortLabel } from '../../../utils/adminBookingResortOptions';
import {
  getEffectiveManagedResort,
  isResortAdminNavLoading,
} from '../../../utils/resortAdminBranding';

// ----------------------------------------------------------------------

NavbarBrand.propTypes = {
  isCollapse: PropTypes.bool,
};

export default function NavbarBrand({ isCollapse }) {
  const { user, isInitialized } = useAuth();
  const { translate } = useLocales();
  const navLoading = isResortAdminNavLoading({ isInitialized, user });

  const managedResort =
    user?.role === 'RESORT_ADMIN' && !navLoading ? getEffectiveManagedResort(user) : null;
  const resortLabel = managedResort
    ? formatAdminBookingResortLabel(managedResort, translate)
    : null;
  const showSchool = Boolean(resortLabel && resortLabel !== '—');

  return (
    <Link
      underline="none"
      color="inherit"
      component={RouterLink}
      to={PATH_DASHBOARD.root}
      sx={{
        display: 'block',
        width: 1,
        minWidth: 0,
        ...(isCollapse && { width: 'auto' }),
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          minWidth: 0,
          ...(isCollapse && { justifyContent: 'center' }),
        }}
      >
        <Box
          component="img"
          src="/logo/logo_single.svg"
          alt="Snowmatch"
          sx={{
            width: 28,
            height: 28,
            flexShrink: 0,
            display: 'block',
          }}
        />

        {!isCollapse && (
          <>
            <Typography
              variant="subtitle1"
              noWrap
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              snowmatch
            </Typography>

            {showSchool && (
              <>
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{
                    borderColor: 'grey.400',
                    my: 0.5,
                  }}
                />
                <Typography
                  variant="subtitle1"
                  noWrap
                  sx={{
                    fontWeight: 500,
                    color: '#1B5E20',
                    letterSpacing: '-0.01em',
                    lineHeight: 1.2,
                    minWidth: 0,
                  }}
                >
                  {resortLabel}
                </Typography>
              </>
            )}
          </>
        )}
      </Stack>
    </Link>
  );
}
