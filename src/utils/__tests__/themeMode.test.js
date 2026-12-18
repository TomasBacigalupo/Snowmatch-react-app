import {
  DARK_BRAND_PRIMARY,
  isBlackBrandPrimary,
  nextThemeMode,
  resolvePrimaryColor,
  resolveThemeMode,
} from '../themeMode';

describe('resolveThemeMode', () => {
  it('keeps dark and treats every other value as light', () => {
    expect(resolveThemeMode('dark')).toBe('dark');
    expect(resolveThemeMode('light')).toBe('light');
    expect(resolveThemeMode(undefined)).toBe('light');
    expect(resolveThemeMode('system')).toBe('light');
  });
});

describe('nextThemeMode', () => {
  it('toggles between light and dark', () => {
    expect(nextThemeMode('light')).toBe('dark');
    expect(nextThemeMode('dark')).toBe('light');
    expect(nextThemeMode(undefined)).toBe('dark');
  });
});

describe('resolvePrimaryColor', () => {
  const designer = {
    name: 'designer',
    lighter: '#f1f5f9',
    light: '#94a3b8',
    main: '#000000',
    dark: '#0f172a',
    darker: '#0f172a',
    contrastText: '#ffffff',
  };

  const purple = {
    name: 'purple',
    main: '#7635dc',
    contrastText: '#fff',
  };

  it('leaves the black brand primary unchanged in light mode', () => {
    expect(resolvePrimaryColor(designer, 'light')).toBe(designer);
  });

  it('inverts the black brand primary in dark mode', () => {
    expect(resolvePrimaryColor(designer, 'dark')).toEqual({
      ...designer,
      ...DARK_BRAND_PRIMARY,
      name: 'designer',
    });
    expect(isBlackBrandPrimary({ main: '#000' })).toBe(true);
  });

  it('does not invert colored presets in dark mode', () => {
    expect(resolvePrimaryColor(purple, 'dark')).toBe(purple);
  });
});
