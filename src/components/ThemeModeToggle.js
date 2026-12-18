import PropTypes from 'prop-types';
// @mui
import { Tooltip } from '@mui/material';
// hooks
import useSettings from '../hooks/useSettings';
import useLocales from '../hooks/useLocales';
// utils
import { resolveThemeMode } from '../utils/themeMode';
//
import Iconify from './Iconify';
import { IconButtonAnimate } from './animate';
import { HEADER_NAV_ICON_BUTTON_SX, HEADER_NAV_ICON_SIZE } from './headerNavIcon';

// ----------------------------------------------------------------------

ThemeModeToggle.propTypes = {
  sx: PropTypes.object,
};

export default function ThemeModeToggle({ sx }) {
  const { themeMode, onToggleMode } = useSettings();
  const { translate } = useLocales();
  const isLight = resolveThemeMode(themeMode) === 'light';
  const label = translate(isLight ? 'themeMode.switchToDark' : 'themeMode.switchToLight');

  return (
    <Tooltip title={label}>
      <IconButtonAnimate
        onClick={onToggleMode}
        aria-label={label}
        sx={{
          ...HEADER_NAV_ICON_BUTTON_SX,
          ...sx,
        }}
      >
        <Iconify
          icon={isLight ? 'hugeicons:moon-02' : 'hugeicons:sun-03'}
          width={HEADER_NAV_ICON_SIZE}
          height={HEADER_NAV_ICON_SIZE}
        />
      </IconButtonAnimate>
    </Tooltip>
  );
}
