import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useTodos } from '../context/TodoContext';

interface Props {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const TRACK_W = 54;
const TRACK_H = 30;
const PADDING = 3;
const THUMB_W = 30; // iOS 26 wider oblong liquid-glass thumb
const THUMB_H = TRACK_H - PADDING * 2;
const TRAVEL = TRACK_W - THUMB_W - PADDING * 2;

/**
 * Custom iOS 26 Liquid Glass toggle switch.
 * Replaces the flat OS/browser <Switch> with a translucent blurred pill track
 * and an elongated optical-glass sliding thumb.
 */
export function GlassToggle({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
}: Props) {
  const { theme } = useTodos();
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      friction: 7,
      tension: 85,
      useNativeDriver: false,
    }).start();
  }, [value, anim]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRAVEL],
  });

  const trackBg = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      theme.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(120, 134, 160, 0.22)',
      theme.isDark ? 'rgba(10, 132, 255, 0.68)' : 'rgba(0, 122, 255, 0.72)',
    ],
  });

  const trackBlur: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(18px) saturate(200%)',
          WebkitBackdropFilter: 'blur(18px) saturate(200%)',
          boxShadow: value
            ? 'inset 0 1px 2px rgba(255,255,255,0.42), inset 0 -1px 2px rgba(0,42,120,0.22), 0 2px 10px rgba(0,122,255,0.24)'
            : theme.isDark
              ? 'inset 0 1px 2px rgba(0,0,0,0.38), inset 0 -1px 1px rgba(255,255,255,0.12)'
              : 'inset 0 1.5px 3px rgba(15,28,58,0.16), inset 0 -1px 1px rgba(255,255,255,0.72)',
        } as unknown as ViewStyle)
      : undefined;

  const thumbGlossWeb: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(10px) saturate(180%)',
          WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          boxShadow:
            'inset 0 1.5px 0 rgba(255,255,255,0.98), inset 0 -1px 1px rgba(18,38,76,0.10), 0 2px 6px rgba(12,26,56,0.24)',
        } as unknown as ViewStyle)
      : undefined;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 1.12,
      friction: 7,
      tension: 160,
      useNativeDriver: false,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 7,
      tension: 140,
      useNativeDriver: false,
    }).start();
  };

  return (
    <Pressable
      onPress={() => {
        if (!disabled) onValueChange(!value);
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={accessibilityLabel}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Animated.View
        style={[
          styles.track,
          trackBlur,
          {
            backgroundColor: trackBg,
            borderTopColor: value
              ? 'rgba(255, 255, 255, 0.58)'
              : theme.glassSpecularTop,
            borderLeftColor: value
              ? 'rgba(255, 255, 255, 0.36)'
              : theme.glassSpecularSide,
            borderRightColor: value
              ? 'rgba(255, 255, 255, 0.28)'
              : theme.glassBorder,
            borderBottomColor: value
              ? 'rgba(255, 255, 255, 0.24)'
              : theme.glassBorder,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.trackSheen,
            {
              backgroundColor: value
                ? 'rgba(255, 255, 255, 0.22)'
                : theme.isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(255, 255, 255, 0.30)',
            },
          ]}
        />

        <Animated.View
          style={[
            styles.thumb,
            thumbGlossWeb,
            {
              backgroundColor: theme.isDark
                ? 'rgba(248, 251, 255, 0.90)'
                : 'rgba(255, 255, 255, 0.88)',
              transform: [{ translateX }, { scaleX: pressScale }],
            },
          ]}
        >
          <View style={styles.thumbHighlight} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    padding: PADDING,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  trackSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  thumb: {
    width: THUMB_W,
    height: THUMB_H,
    borderRadius: THUMB_H / 2,
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#0A1938',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.24,
    shadowRadius: 5,
  },
  thumbHighlight: {
    position: 'absolute',
    top: 2,
    left: 5,
    right: 5,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
});
