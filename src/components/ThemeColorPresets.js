import PropTypes from 'prop-types';
import { useMemo } from 'react';
// @mui
import { alpha, ThemeProvider, createTheme, useTheme } from '@mui/material/styles';
// hooks
import useSettings from '../hooks/useSettings';
import { resolvePrimaryColor } from '../utils/themeMode';
//
import componentsOverride from '../theme/overrides';

// ----------------------------------------------------------------------

ThemeColorPresets.propTypes = {
  children: PropTypes.node,
};

export default function ThemeColorPresets({ children }) {
  const defaultTheme = useTheme();
  const { setColor, themeMode } = useSettings();

  const themeOptions = useMemo(() => {
    const primary = resolvePrimaryColor(setColor, themeMode || defaultTheme.palette.mode);

    return {
      ...defaultTheme,
      palette: {
        ...defaultTheme.palette,
        primary,
      },
      customShadows: {
        ...defaultTheme.customShadows,
        primary: `0 8px 16px 0 ${alpha(primary.main, 0.24)}`,
      },
    };
  }, [setColor, themeMode, defaultTheme]);

  const theme = createTheme(themeOptions);
  theme.components = componentsOverride(theme);

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
