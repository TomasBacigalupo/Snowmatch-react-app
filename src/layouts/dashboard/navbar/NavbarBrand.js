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

// snowmatch.png is 2000x800 with the blue wordmark in bbox (227, 289, 1774, 511)
const WORDMARK = {
  src: '/logo/snowmatch.png',
  imageWidth: 2000,
  imageHeight: 800,
  contentX: 227,
  contentY: 289,
  contentWidth: 1547,
  contentHeight: 222,
};

// SNOWMATCH_5.png is 801x800 with the blue mark in bbox (108, 276, 691, 526)
const MARK = {
  src: '/logo/SNOWMATCH_5.png',
  imageWidth: 801,
  imageHeight: 800,
  contentX: 108,
  contentY: 276,
  contentWidth: 583,
  contentHeight: 250,
};

function CroppedLogo({ asset, width, height, alt }) {
  return (
    <Box
      sx={{
        py: 1,
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          width,
          height,
          overflow: 'hidden',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <Box
          component="img"
          src={asset.src}
          alt={alt}
          sx={{
            position: 'absolute',
            width: `${(asset.imageWidth / asset.contentWidth) * 100}%`,
            height: `${(asset.imageHeight / asset.contentHeight) * 100}%`,
            left: `${(-asset.contentX / asset.contentWidth) * 100}%`,
            top: `${(-asset.contentY / asset.contentHeight) * 100}%`,
            maxWidth: 'none',
            display: 'block',
          }}
        />
      </Box>
    </Box>
  );
}

CroppedLogo.propTypes = {
  asset: PropTypes.object.isRequired,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
  alt: PropTypes.string.isRequired,
};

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
        display: 'flex',
        justifyContent: 'center',
        width: 1,
        minWidth: 0,
        ...(isCollapse && { width: 'auto' }),
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        spacing={1}
        sx={{
          minWidth: 0,
        }}
      >
        {isCollapse ? (
          <CroppedLogo asset={MARK} width={28} height={14} alt="Snowmatch" />
        ) : (
          <CroppedLogo
            asset={WORDMARK}
            width={showSchool ? 112 : 156}
            height={showSchool ? 16 : 22}
            alt="Snowmatch"
          />
        )}

        {!isCollapse && showSchool && (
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
                color: 'text.primary',
                letterSpacing: '-0.01em',
                lineHeight: 1.2,
                minWidth: 0,
              }}
            >
              {resortLabel}
            </Typography>
          </>
        )}
      </Stack>
    </Link>
  );
}
