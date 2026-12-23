export type ThemeMode = 'light' | 'dark';

export type GlassSurfaceRole = 'chrome' | 'card' | 'overlay' | 'sheet' | 'control';

const palette = {
  red500: '#DB3022',
  red600: '#B82218',
  green500: '#287A55',
  amber500: '#FFBA49',
  neutral0: '#FFFFFF',
  neutral50: '#F8F8FA',
  neutral100: '#F2F2F2',
  neutral200: '#E5E5EA',
  neutral300: '#D1D1D6',
  neutral500: '#9B9B9B',
  neutral700: '#444444',
  neutral900: '#222222',
  black: '#000000',
} as const;

export const lightColors = {
  background: '#F1F7F3',
  backgroundMuted: '#E8F1EB',
  surface: 'rgba(255, 255, 255, 0.68)',
  surfaceRaised: 'rgba(255, 255, 255, 0.78)',
  surfaceMuted: 'rgba(231, 242, 235, 0.72)',
  textPrimary: palette.neutral900,
  textSecondary: palette.neutral500,
  textMuted: palette.neutral700,
  textInverse: palette.neutral0,
  accent: palette.green500,
  accentPressed: '#1F6042',
  success: palette.green500,
  warning: palette.amber500,
  danger: palette.red500,
  overlayStrong: 'rgba(0, 0, 0, 0.72)',
  overlayMedium: 'rgba(0, 0, 0, 0.56)',
  borderSubtle: 'rgba(34, 34, 34, 0.08)',
  borderStrong: 'rgba(34, 34, 34, 0.18)',
  scrim: 'rgba(0, 0, 0, 0.24)',
};

export const darkColors = {
  background: '#111113',
  backgroundMuted: '#18181B',
  surface: '#1F1F23',
  surfaceRaised: 'rgba(31, 31, 35, 0.92)',
  surfaceMuted: '#2A2A2F',
  textPrimary: palette.neutral0,
  textSecondary: '#B4B4BB',
  textMuted: palette.neutral300,
  textInverse: palette.neutral0,
  accent: '#62C991',
  accentPressed: '#82D9A8',
  success: '#48D16F',
  warning: palette.amber500,
  danger: '#FF5A4D',
  overlayStrong: 'rgba(0, 0, 0, 0.78)',
  overlayMedium: 'rgba(0, 0, 0, 0.62)',
  borderSubtle: 'rgba(255, 255, 255, 0.12)',
  borderStrong: 'rgba(255, 255, 255, 0.22)',
  scrim: 'rgba(0, 0, 0, 0.46)',
};

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  pill: 999,
};

export const typography = {
  display: { fontSize: 48, lineHeight: 50, fontWeight: '900' as const },
  titleLarge: { fontSize: 34, lineHeight: 40, fontWeight: '700' as const },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  button: { fontSize: 14, lineHeight: 18, fontWeight: '700' as const },
  price: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
};

export const motion = {
  fast: 140,
  base: 220,
  slow: 360,
  glass: 500,
  springSoft: {
    damping: 18,
    stiffness: 180,
  },
  springSnappy: {
    damping: 14,
    stiffness: 260,
  },
};

export const shadows = {
  none: {
    shadowOpacity: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
  glass: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const glassTokens = {
  chrome: {
    glassEffectStyle: 'regular',
    blurIntensity: 72,
    tint: 'systemMaterial',
    lightTintColor: 'rgba(244, 255, 248, 0.38)',
    darkTintColor: 'rgba(25, 38, 31, 0.58)',
    lightFallbackColor: 'rgba(255, 255, 255, 0.66)',
    darkFallbackColor: 'rgba(26, 40, 32, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.62)',
  },
  card: {
    glassEffectStyle: 'regular',
    blurIntensity: 40,
    tint: 'light',
    lightTintColor: 'rgba(247, 255, 250, 0.34)',
    darkTintColor: 'rgba(28, 43, 34, 0.52)',
    lightFallbackColor: 'rgba(255, 255, 255, 0.70)',
    darkFallbackColor: 'rgba(31, 48, 38, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.58)',
  },
  overlay: {
    glassEffectStyle: 'clear',
    blurIntensity: 56,
    tint: 'prominent',
    lightTintColor: 'rgba(244, 255, 248, 0.32)',
    darkTintColor: 'rgba(8, 20, 13, 0.4)',
    lightFallbackColor: 'rgba(245, 255, 249, 0.8)',
    darkFallbackColor: 'rgba(8, 20, 13, 0.64)',
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  sheet: {
    glassEffectStyle: 'regular',
    blurIntensity: 64,
    tint: 'systemMaterial',
    lightTintColor: 'rgba(247, 255, 250, 0.64)',
    darkTintColor: 'rgba(25, 40, 31, 0.76)',
    lightFallbackColor: 'rgba(248, 255, 250, 0.9)',
    darkFallbackColor: 'rgba(25, 40, 31, 0.92)',
    borderColor: 'rgba(255, 255, 255, 0.66)',
  },
  control: {
    glassEffectStyle: 'regular',
    blurIntensity: 50,
    tint: 'light',
    lightTintColor: 'rgba(245, 255, 249, 0.44)',
    darkTintColor: 'rgba(28, 43, 34, 0.62)',
    lightFallbackColor: 'rgba(249, 255, 251, 0.78)',
    darkFallbackColor: 'rgba(28, 43, 34, 0.78)',
    borderColor: 'rgba(255, 255, 255, 0.62)',
  },
} as const;

export const designTokens = {
  colors: {
    light: lightColors,
    dark: darkColors,
  },
  glass: glassTokens,
  motion,
  radius,
  shadows,
  spacing,
  typography,
};

export const getThemeColors = (mode: ThemeMode) => (mode === 'dark' ? darkColors : lightColors);
