// ----------------------------------------------------------------------

export const DARK_BRAND_PRIMARY = {
  lighter: '#1e293b',
  light: '#cbd5e1',
  main: '#f8fafc',
  dark: '#e2e8f0',
  darker: '#cbd5e1',
  contrastText: '#000000',
};

const BLACK_BRAND_NAMES = new Set(['default', 'designer']);

export function resolveThemeMode(themeMode) {
  return themeMode === 'dark' ? 'dark' : 'light';
}

export function nextThemeMode(themeMode) {
  return resolveThemeMode(themeMode) === 'light' ? 'dark' : 'light';
}

export function isBlackBrandPrimary(preset) {
  if (!preset) {
    return false;
  }

  if (BLACK_BRAND_NAMES.has(preset.name)) {
    return true;
  }

  const main = String(preset.main || '').toLowerCase();
  return main === '#000' || main === '#000000';
}

export function resolvePrimaryColor(preset, themeMode) {
  if (resolveThemeMode(themeMode) !== 'dark' || !isBlackBrandPrimary(preset)) {
    return preset;
  }

  return {
    ...preset,
    ...DARK_BRAND_PRIMARY,
    name: preset.name,
  };
}
