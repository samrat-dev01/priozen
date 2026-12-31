import { useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  /** Very narrow phones (<= 359px, e.g., iPhone SE 1st gen, compact Androids) */
  isCompact: boolean;
  /** Small phones (<= 389px, e.g., iPhone SE 2/3, 360dp Androids) */
  isSmall: boolean;
  /** Short viewport height (<= 700px) */
  isShort: boolean;
  /** Tablets / large screens (>= 600px) */
  isTablet: boolean;
  /** Horizontal screen edge gutter */
  gutter: number;
  /** Standard card inner padding */
  cardPad: number;
  /** Bottom scroll clearance above the floating pill dock */
  dockClearance: number;
  /** Scale a font size gently down on very narrow screens */
  fs: (base: number, min?: number) => number;
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 360;
  const isSmall = width < 390;
  const isShort = height < 700;
  const isTablet = width >= 600;

  const gutter = isCompact ? 12 : 16;
  const cardPad = isCompact ? 12 : 16;
  const dockClearance = isCompact ? 96 : 104;

  const fs = (base: number, min?: number) => {
    const floor = min ?? Math.max(10, base - 3);
    if (isCompact) return Math.max(floor, Math.round(base * 0.88));
    if (isSmall) return Math.max(floor, Math.round(base * 0.94));
    return base;
  };

  return {
    width,
    height,
    isCompact,
    isSmall,
    isShort,
    isTablet,
    gutter,
    cardPad,
    dockClearance,
    fs,
  };
}
