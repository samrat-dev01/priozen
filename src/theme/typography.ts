import { Platform, TextStyle } from 'react-native';

export const DEFAULT_LETTER_SPACING = 0.4;

/**
 * Poppins typography tokens softened away from heavy black weights:
 * - regular: 400
 * - medium:  500
 * - bold:    600 SemiBold (refined, airy hierarchy without heavy black text)
 * - black:   700 Bold (reserved for hero numbers only)
 */
export const FONT_FAMILY = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  bold: 'Poppins_600SemiBold',
  black: 'Poppins_700Bold',
} as const;

export const TYPE = {
  display: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  title: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  cardTitle: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  body: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13.5,
    lineHeight: 20,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  bodyMedium: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 13.5,
    lineHeight: 20,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  caption: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  label: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: DEFAULT_LETTER_SPACING,
    textTransform: 'uppercase',
  } as TextStyle,
  pill: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 11.5,
    lineHeight: 15,
    letterSpacing: DEFAULT_LETTER_SPACING,
  } as TextStyle,
  kpi: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: DEFAULT_LETTER_SPACING,
    ...(Platform.OS === 'web' ? { fontVariant: ['tabular-nums'] } : {}),
  } as TextStyle,
};
