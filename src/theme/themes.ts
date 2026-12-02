// ============================================================
// RexCash — Dynamic Theme Engine Registry & Types
// ============================================================

export interface AppThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryText: string;
  ink: string;
  inkMuted: string;
  border: string;
  shadow: string;
  success: string;
  warning: string;
  danger: string;
  badgeBg: string;
  halftoneColor: string;
}

export interface AppTheme {
  id: string;
  name: string;
  tagline: string;
  previewColors: [string, string, string];
  colors: AppThemeColors;
}

export const THEME_STORAGE_KEYS = {
  ACTIVE_THEME: '@rexcash_active_theme',
  DOWNLOADED_THEMES: '@rexcash_downloaded_themes',
} as const;

export const DEFAULT_THEME_ID = 'neo-manga-crimson';

/**
 * Default built-in Neo-Manga Crimson theme (1:1 with original brutalist.ts palette)
 */
export const NEO_MANGA_CRIMSON_THEME: AppTheme = {
  id: DEFAULT_THEME_ID,
  name: 'Neo-Manga Crimson',
  tagline: 'Kertas komik hangat dengan aksen merah crimson ikonik RexCash',
  previewColors: ['#FCF9EF', '#E63946', '#111111'],
  colors: {
    background: '#FCF9EF',
    surface: '#FFFFFF',
    surfaceAlt: '#F1EEE4',
    primary: '#E63946',
    primaryText: '#FFFFFF',
    ink: '#111111',
    inkMuted: '#5B403F',
    border: '#111111',
    shadow: '#111111',
    success: '#15803D',
    warning: '#FFE600',
    danger: '#BA1A1A',
    badgeBg: '#FFDAD8',
    halftoneColor: '#111111',
  },
};

/**
 * Built-in theme registry (extensible without breaking existing defaults)
 */
export const AVAILABLE_THEMES: AppTheme[] = [
  NEO_MANGA_CRIMSON_THEME,
];

/**
 * Runtime validator for JSON / Supabase downloaded themes
 */
export function isValidAppTheme(input: unknown): input is AppTheme {
  if (!input || typeof input !== 'object') return false;
  const candidate = input as Partial<AppTheme>;
  if (
    typeof candidate.id !== 'string' ||
    !candidate.id.trim() ||
    typeof candidate.name !== 'string' ||
    typeof candidate.tagline !== 'string' ||
    !Array.isArray(candidate.previewColors) ||
    candidate.previewColors.length < 3 ||
    !candidate.colors ||
    typeof candidate.colors !== 'object'
  ) {
    return false;
  }

  const requiredColorKeys: (keyof AppThemeColors)[] = [
    'background',
    'surface',
    'surfaceAlt',
    'primary',
    'primaryText',
    'ink',
    'inkMuted',
    'border',
    'shadow',
    'success',
    'warning',
    'danger',
    'badgeBg',
    'halftoneColor',
  ];

  const colorObj = candidate.colors as unknown as Record<string, unknown>;
  return requiredColorKeys.every((key) => typeof colorObj[key] === 'string' && colorObj[key] !== '');
}
