/**
 * Neo-Manga Comic Brutalism Theme System
 * Direct 1:1 translation from DESIGN.md and Stitch HTML files
 */

export const colors = {
  // Canvas & Surfaces (Warm newsprint paper tones)
  canvas: '#FCF9EF',
  background: '#FCF9EF',
  surface: '#FCF9EF',
  surfaceBright: '#FCF9EF',
  surfaceDim: '#DDDAD0',
  surfaceContainerLowest: '#FFFFFF', // Pure paper white for cards
  surfaceContainerLow: '#F7F4EA',
  surfaceContainer: '#F1EEE4',
  surfaceContainerHigh: '#EBE8DE',
  surfaceContainerHighest: '#E5E2D9',
  surfaceVariant: '#E5E2D9',

  // Ink Black & Text
  inkBlack: '#111111',
  onSurface: '#1C1C16',
  onSurfaceVariant: '#5B403F',
  inverseSurface: '#31312A',
  inverseOnSurface: '#F4F1E7',

  // Primary / Impact Crimson (High-voltage focal color)
  primary: '#B7102A',
  primaryImpact: '#E63946',
  onPrimary: '#FFFFFF',
  primaryContainer: '#DB313F',
  onPrimaryContainer: '#FFFBFF',
  primaryFixed: '#FFDAD8',
  primaryFixedDim: '#FFB3B1',
  onPrimaryFixed: '#410007',
  onPrimaryFixedVariant: '#92001C',

  // Secondary
  secondary: '#5F5E5E',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E5E2E1',
  onSecondaryContainer: '#656464',
  secondaryFixed: '#E5E2E1',
  secondaryFixedDim: '#C8C6C5',
  onSecondaryFixed: '#1C1B1B',
  onSecondaryFixedVariant: '#474646',

  // Tertiary
  tertiary: '#5A5C5C',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#737575',
  onTertiaryContainer: '#FCFCFC',

  // Outlines & Borders
  outline: '#8F6F6E',
  outlineVariant: '#E4BEBC',
  borderBlack: '#111111',

  // Alerts & Status
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  success: '#15803D',

  // Screentone & Halftone patterns
  screentoneGray: '#71717A',
  screentoneLight: '#D4D4D8',
} as const;

export const borders = {
  keyline: 2.5,
  thick: 2.5,
  medium: 2,
  thin: 1.5,
  hairline: 1,
  color: colors.borderBlack,
} as const;

export const radii = {
  none: 0,
  sm: 2,
  default: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999,
} as const;

export const shadows = {
  hardNone: {
    offset: 0,
    color: colors.inkBlack,
  },
  hardSm: {
    offset: 2,
    color: colors.inkBlack,
  },
  hardMd: {
    offset: 3,
    color: colors.inkBlack,
  },
  hardLg: {
    offset: 4,
    color: colors.inkBlack,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  gutterSm: 12,
  md: 16,
  marginMobile: 16,
  lg: 20,
  margin: 20,
  xl: 28,
  xxl: 36,
} as const;

export const typography = {
  displayHero: {
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '900' as const,
    letterSpacing: -1.5,
  },
  displayHeroMobile: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '900' as const,
    letterSpacing: -1,
  },
  headlineLg: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  headlineMd: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800' as const,
    letterSpacing: -0.2,
  },
  headlineSm: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700' as const,
    letterSpacing: 0,
  },
  bodyLg: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  bodyMd: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
  bodySm: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
  labelBadge: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900' as const,
    letterSpacing: 0.6,
  },
  labelCaption: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
  },
} as const;

export * from './themes';
import type { AppTheme } from './themes';

/**
 * Maps an AppTheme into the legacy brutalist color token shape for full-app theming
 */
export function mapAppThemeToBrutalistColors(appTheme: AppTheme) {
  const c = appTheme.colors;
  return {
    ...colors,
    canvas: c.background,
    background: c.background,
    surface: c.background,
    surfaceBright: c.background,
    surfaceContainerLowest: c.surface,
    surfaceContainer: c.surfaceAlt,
    inkBlack: c.ink,
    onSurface: c.ink,
    onSurfaceVariant: c.inkMuted,
    primary: c.primary,
    primaryImpact: c.primary,
    onPrimary: c.primaryText,
    primaryFixed: c.badgeBg,
    borderBlack: c.border,
    error: c.danger,
    success: c.success,
  };
}

export const theme = {
  colors,
  borders,
  radii,
  shadows,
  spacing,
  typography,
};

export default theme;
