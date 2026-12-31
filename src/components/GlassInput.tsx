import React, { useState } from 'react';
import {
  Platform,
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useTodos } from '../context/TodoContext';
import { FONT_FAMILY } from '../theme/typography';

interface Props extends TextInputProps {
  containerStyle?: StyleProp<ViewStyle>;
  borderRadius?: number;
  variant?: 'pill' | 'area' | 'ghost';
  leftSlot?: (focused: boolean) => React.ReactNode;
  rightSlot?: (focused: boolean) => React.ReactNode;
}

/**
 * iOS 26 Liquid Glass input with refined focus feedback:
 * - No ugly default browser outline ring
 * - Smooth optical blue halo + luminous frosted border + subtle brighten on focus
 */
export function GlassInput({
  containerStyle,
  borderRadius = 16,
  variant = 'pill',
  leftSlot,
  rightSlot,
  style,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const { theme } = useTodos();
  const [focused, setFocused] = useState(false);

  const isGhost = variant === 'ghost';

  const focusWebStyle: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          transition: 'border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease',
          backdropFilter: isGhost ? undefined : 'blur(20px) saturate(200%)',
          WebkitBackdropFilter: isGhost ? undefined : 'blur(20px) saturate(200%)',
          boxShadow: focused
            ? theme.isDark
              ? '0 0 0 3px rgba(59, 156, 255, 0.28), inset 0 1px 0 rgba(255,255,255,0.22)'
              : '0 0 0 3px rgba(0, 122, 255, 0.18), inset 0 1px 0 rgba(255,255,255,0.9)'
            : isGhost
              ? 'none'
              : theme.isDark
                ? 'inset 0 1px 0 rgba(255,255,255,0.12)'
                : 'inset 0 1px 0 rgba(255,255,255,0.65)',
        } as unknown as ViewStyle)
      : undefined;

  const cleanTextWeb: TextStyle | undefined =
    Platform.OS === 'web'
      ? ({
          outlineStyle: 'none',
          outlineWidth: 0,
          boxShadow: 'none',
        } as unknown as TextStyle)
      : undefined;

  return (
    <View
      style={[
        styles.wrapper,
        variant === 'area' && styles.areaWrapper,
        {
          borderRadius,
          borderWidth: isGhost ? 1 : 1,
          backgroundColor: isGhost
            ? focused
              ? theme.isDark
                ? 'rgba(255, 255, 255, 0.06)'
                : 'rgba(255, 255, 255, 0.42)'
              : 'transparent'
            : focused
              ? theme.isDark
                ? 'rgba(30, 44, 72, 0.50)'
                : 'rgba(255, 255, 255, 0.58)'
              : theme.surfaceAlt,
          borderColor: focused
            ? `${theme.primary}99`
            : isGhost
              ? 'transparent'
              : theme.glassSpecularSide,
        },
        focusWebStyle,
        containerStyle,
      ]}
    >
      {leftSlot ? leftSlot(focused) : null}
      <TextInput
        {...rest}
        placeholderTextColor={rest.placeholderTextColor ?? theme.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          variant === 'area' && styles.areaInput,
          cleanTextWeb,
          { color: theme.text },
          style,
        ]}
      />
      {rightSlot ? rightSlot(focused) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    minHeight: 42,
  },
  areaWrapper: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 14,
    paddingVertical: 6,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  areaInput: {
    minHeight: 72,
    textAlignVertical: 'top',
    lineHeight: 20,
    paddingVertical: 0,
  },
});
