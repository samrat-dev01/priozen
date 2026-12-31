import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTodos } from '../context/TodoContext';
import { GlassSurface } from './GlassSurface';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

export function UndoToast() {
  const { toast, dismissToast, theme } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, isCompact } = useResponsive();
  const translateY = useRef(new Animated.Value(24)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.95)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    if (!toast) return;
    translateY.setValue(24);
    opacity.setValue(0);
    scale.setValue(0.95);

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 7,
        tension: 95,
        useNativeDriver: useNative,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 110,
        useNativeDriver: useNative,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [toast, translateY, opacity, scale, useNative]);

  if (!toast) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        {
          left: gutter,
          right: gutter,
          bottom: Math.max(insets.bottom, isCompact ? 8 : 12) + (isCompact ? 64 : 74),
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <GlassSurface variant="capsule" borderRadius={22} contentStyle={styles.toastInner}>
        <Ionicons name="checkmark-circle" size={18} color={theme.primary} />
        <Text style={[styles.message, { color: theme.text }]} numberOfLines={2}>
          {toast.message}
        </Text>
        {toast.actionLabel && toast.onAction ? (
          <Pressable
            onPress={() => {
              toast.onAction?.();
              dismissToast();
            }}
            style={[styles.actionBtn, { backgroundColor: theme.primarySoft }]}
            hitSlop={8}
          >
            <Text style={[styles.actionText, { color: theme.primary }]}>{toast.actionLabel}</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={dismissToast} hitSlop={8}>
          <Ionicons name="close" size={16} color={theme.textMuted} />
        </Pressable>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 99,
  },
  toastInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  message: {
    flex: 1,
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 13.5,
  },
  actionBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  actionText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
});
