import { Priority } from '../types/todo';

export interface AppTheme {
  isDark: boolean;
  bg: string;
  outerBg: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryGlass: string;
  primarySoft: string;
  primaryText: string;
  danger: string;
  dangerGlass: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  shadow: string;
  priority: Record<Priority, { main: string; soft: string; text: string }>;
  notificationBg: string;
  notificationBorder: string;
  // Authentic translucent iOS 26 Liquid Glass material tokens
  glassFill: string;
  glassFillStrong: string;
  glassFillSubtle: string;
  glassBorder: string;
  glassSpecularTop: string;
  glassSpecularSide: string;
  glassInnerGloss: string;
  glassActiveLens: string;
  glassBlurTint: 'light' | 'dark' | 'systemMaterialLight' | 'systemMaterialDark';
  glassShadow: string;
}

/**
 * Apple iOS 26 Liquid Glass — Light Mode (true translucent frosted opacity)
 */
export const LIGHT_THEME: AppTheme = {
  isDark: false,
  bg: '#E8F0FA',
  outerBg: '#CFDCF0',
  surface: 'rgba(255, 255, 255, 0.34)',
  surfaceAlt: 'rgba(255, 255, 255, 0.24)',
  surfaceElevated: 'rgba(255, 255, 255, 0.46)',
  border: 'rgba(255, 255, 255, 0.52)',
  borderStrong: 'rgba(15, 23, 42, 0.14)',
  text: '#2F3642',
  textSecondary: 'rgba(47, 54, 66, 0.78)',
  textMuted: 'rgba(47, 54, 66, 0.56)',
  primary: '#007AFF',
  primaryGlass: 'rgba(0, 122, 255, 0.68)',
  primarySoft: 'rgba(0, 122, 255, 0.14)',
  primaryText: '#FFFFFF',
  danger: '#FF3B30',
  dangerGlass: 'rgba(255, 59, 48, 0.72)',
  dangerSoft: 'rgba(255, 59, 48, 0.15)',
  success: '#25B34B',
  successSoft: 'rgba(52, 199, 89, 0.16)',
  warning: '#F58F00',
  warningSoft: 'rgba(255, 149, 0, 0.16)',
  shadow: 'rgba(20, 52, 108, 0.13)',
  priority: {
    urgent: { main: '#FF3B30', soft: 'rgba(255, 59, 48, 0.15)', text: '#B81F17' },
    high: { main: '#FF9500', soft: 'rgba(255, 149, 0, 0.16)', text: '#A65B00' },
    medium: { main: '#007AFF', soft: 'rgba(0, 122, 255, 0.14)', text: '#004FA6' },
    low: { main: '#2FB953', soft: 'rgba(52, 199, 89, 0.15)', text: '#187531' },
  },
  notificationBg: 'rgba(255, 255, 255, 0.44)',
  notificationBorder: 'rgba(255, 255, 255, 0.72)',
  glassFill: 'rgba(255, 255, 255, 0.30)',
  glassFillStrong: 'rgba(255, 255, 255, 0.42)',
  glassFillSubtle: 'rgba(255, 255, 255, 0.20)',
  glassBorder: 'rgba(255, 255, 255, 0.44)',
  glassSpecularTop: 'rgba(255, 255, 255, 0.88)',
  glassSpecularSide: 'rgba(255, 255, 255, 0.48)',
  glassInnerGloss: 'rgba(255, 255, 255, 0.65)',
  glassActiveLens: 'rgba(255, 255, 255, 0.58)',
  glassBlurTint: 'light',
  glassShadow: 'rgba(18, 48, 102, 0.16)',
};

/**
 * Apple iOS 26 Liquid Glass — Dark Mode (deep translucent sapphire glass)
 */
export const DARK_THEME: AppTheme = {
  isDark: true,
  bg: '#060A14',
  outerBg: '#03050A',
  surface: 'rgba(20, 30, 52, 0.30)',
  surfaceAlt: 'rgba(255, 255, 255, 0.08)',
  surfaceElevated: 'rgba(26, 38, 66, 0.42)',
  border: 'rgba(255, 255, 255, 0.16)',
  borderStrong: 'rgba(255, 255, 255, 0.26)',
  text: '#E6EBF2',
  textSecondary: 'rgba(230, 235, 242, 0.76)',
  textMuted: 'rgba(230, 235, 242, 0.54)',
  primary: '#3B9CFF',
  primaryGlass: 'rgba(10, 132, 255, 0.56)',
  primarySoft: 'rgba(10, 132, 255, 0.22)',
  primaryText: '#FFFFFF',
  danger: '#FF544A',
  dangerGlass: 'rgba(255, 69, 58, 0.58)',
  dangerSoft: 'rgba(255, 69, 58, 0.22)',
  success: '#38D962',
  successSoft: 'rgba(48, 209, 88, 0.2)',
  warning: '#FFAA24',
  warningSoft: 'rgba(255, 159, 10, 0.22)',
  shadow: 'rgba(0, 0, 0, 0.48)',
  priority: {
    urgent: { main: '#FF544A', soft: 'rgba(255, 69, 58, 0.22)', text: '#FFACA7' },
    high: { main: '#FFAA24', soft: 'rgba(255, 159, 10, 0.22)', text: '#FFD594' },
    medium: { main: '#3B9CFF', soft: 'rgba(10, 132, 255, 0.24)', text: '#9DCEFF' },
    low: { main: '#38D962', soft: 'rgba(48, 209, 88, 0.2)', text: '#98EDAC' },
  },
  notificationBg: 'rgba(18, 28, 48, 0.42)',
  notificationBorder: 'rgba(255, 255, 255, 0.22)',
  glassFill: 'rgba(16, 26, 46, 0.28)',
  glassFillStrong: 'rgba(20, 32, 58, 0.40)',
  glassFillSubtle: 'rgba(255, 255, 255, 0.06)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassSpecularTop: 'rgba(255, 255, 255, 0.38)',
  glassSpecularSide: 'rgba(255, 255, 255, 0.18)',
  glassInnerGloss: 'rgba(255, 255, 255, 0.18)',
  glassActiveLens: 'rgba(255, 255, 255, 0.18)',
  glassBlurTint: 'dark',
  glassShadow: 'rgba(0, 0, 0, 0.56)',
};
