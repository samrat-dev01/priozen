import React from 'react';
import {
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useTodos } from '../context/TodoContext';

export type GlassVariant = 'regular' | 'strong' | 'subtle' | 'capsule' | 'tinted';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  variant?: GlassVariant;
  tintColor?: string;
  intensity?: number;
  borderRadius?: number;
  accentBorderColor?: string;
}

/**
 * Cross-platform iOS 26 Liquid Glass material.
 * True low-opacity frosted blur + high saturation refraction + specular rim & inner gloss.
 */
export function GlassSurface({
  children,
  style,
  contentStyle,
  variant = 'regular',
  tintColor,
  intensity,
  borderRadius = 22,
  accentBorderColor,
}: Props) {
  const { theme } = useTodos();

  const fillColor =
    tintColor ??
    (variant === 'tinted'
      ? theme.primaryGlass
      : variant === 'strong' || variant === 'capsule'
        ? theme.glassFillStrong
        : variant === 'subtle'
          ? theme.glassFillSubtle
          : theme.glassFill);

  const blurPx =
    variant === 'capsule'
      ? 34
      : variant === 'strong' || variant === 'tinted'
        ? 28
        : variant === 'subtle'
          ? 20
          : 26;

  const nativeIntensity =
    intensity ??
    (variant === 'capsule'
      ? 80
      : variant === 'strong' || variant === 'tinted'
        ? 68
        : variant === 'subtle'
          ? 42
          : 58);

  const webGlassStyle: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: `blur(${blurPx}px) saturate(210%)`,
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(210%)`,
          boxShadow: theme.isDark
            ? `inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(255,255,255,0.06), 0 ${variant === 'capsule' ? 14 : 8}px ${variant === 'capsule' ? 32 : 20}px rgba(0,0,0,0.42)`
            : `inset 0 1.5px 0 rgba(255,255,255,0.88), inset 0 -1px 0 rgba(255,255,255,0.34), 0 ${variant === 'capsule' ? 12 : 6}px ${variant === 'capsule' ? 28 : 18}px rgba(20,52,108,0.12)`,
        } as unknown as ViewStyle)
      : undefined;

  const outerFrameStyle: ViewStyle = {
    borderRadius,
    borderWidth: 1,
    borderTopColor:
      accentBorderColor ??
      (variant === 'tinted' ? 'rgba(255,255,255,0.58)' : theme.glassSpecularTop),
    borderLeftColor:
      accentBorderColor ??
      (variant === 'tinted' ? 'rgba(255,255,255,0.36)' : theme.glassSpecularSide),
    borderRightColor:
      accentBorderColor ??
      (variant === 'tinted' ? 'rgba(255,255,255,0.22)' : theme.glassBorder),
    borderBottomColor:
      accentBorderColor ??
      (variant === 'tinted' ? 'rgba(255,255,255,0.20)' : theme.glassBorder),
    shadowColor: theme.glassShadow,
    shadowOffset: { width: 0, height: variant === 'capsule' ? 12 : 6 },
    shadowOpacity: theme.isDark ? 0.42 : 0.14,
    shadowRadius: variant === 'capsule' ? 24 : 14,
    elevation: variant === 'capsule' ? 10 : 2,
    overflow: 'hidden',
  };

  const innerGlossOverlay = (
    <View
      pointerEvents="none"
      style={[
        styles.topSheen,
        {
          backgroundColor:
            variant === 'tinted'
              ? 'rgba(255, 255, 255, 0.22)'
              : theme.isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(255, 255, 255, 0.34)',
        },
      ]}
    />
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[outerFrameStyle, { backgroundColor: fillColor }, webGlassStyle, style]}>
        {innerGlossOverlay}
        <View style={[styles.inner, contentStyle]}>{children}</View>
      </View>
    );
  }

  return (
    <View style={[outerFrameStyle, style]}>
      <BlurView
        intensity={nativeIntensity}
        tint={theme.glassBlurTint}
        style={[StyleSheet.absoluteFill, { backgroundColor: fillColor }]}
      />
      {innerGlossOverlay}
      <View style={[styles.inner, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: {
    flexShrink: 1,
  },
  topSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '42%',
    opacity: 0.32,
  },
});
