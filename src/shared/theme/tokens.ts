import { TextStyle } from 'react-native';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primaryText: string;
  accentSoft: string;
  border: string;
  error: string;
  errorSoft: string;
  success: string;
  successSoft: string;
  offlineBg: string;
  offlineBorder: string;
  offlineText: string;
  favourite: string;
}

export const lightColors: ThemeColors = {
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceElevated: '#F3EFE9',
  textPrimary: '#1A1815',
  textSecondary: '#4E4A44',
  textMuted: '#78716C',
  primary: '#B45309',
  primaryPressed: '#92400E',
  primaryText: '#FFFFFF',
  accentSoft: '#FEF3C7',
  border: '#E7E2DA',
  error: '#B91C1C',
  errorSoft: '#FEE2E2',
  success: '#15803D',
  successSoft: '#DCFCE7',
  offlineBg: '#FEF3C7',
  offlineBorder: '#F59E0B',
  offlineText: '#78350F',
  favourite: '#DC2626',
};

export const darkColors: ThemeColors = {
  background: '#121110',
  surface: '#1D1B19',
  surfaceElevated: '#272421',
  textPrimary: '#F5F2ED',
  textSecondary: '#C8C2B8',
  textMuted: '#9A9389',
  primary: '#D97706',
  primaryPressed: '#B45309',
  primaryText: '#FFFFFF',
  accentSoft: '#3B2810',
  border: '#332F2B',
  error: '#F87171',
  errorSoft: '#3B1818',
  success: '#4ADE80',
  successSoft: '#143320',
  offlineBg: '#3D2B0D',
  offlineBorder: '#D97706',
  offlineText: '#FDE68A',
  favourite: '#F87171',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const touchTarget = {
  minSize: 48,
} as const;

export const typography: Record<
  'display' | 'title' | 'heading' | 'subtitle' | 'body' | 'caption' | 'label',
  TextStyle
> = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
};

export interface AppTheme {
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  touchTarget: typeof touchTarget;
}

export const createTheme = (isDark: boolean): AppTheme => ({
  isDark,
  colors: isDark ? darkColors : lightColors,
  spacing,
  radii,
  typography,
  touchTarget,
});
