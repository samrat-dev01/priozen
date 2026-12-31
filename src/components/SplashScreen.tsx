import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { FONT_FAMILY } from '../theme/typography';
import { useResponsive } from '../utils/responsive';

const HERO_BANNER = require('../../assets/hero-banner.jpg');
const LOGO_IMAGE = require('../../assets/priozen-logo.jpg');

interface Props {
  visible: boolean;
  onFinish: () => void;
}

/**
 * Full-screen edge-to-edge animated launch splash screen.
 * Rendered outside the centered app frame so it always fills 100% of the viewport.
 */
export function SplashScreen({ visible, onFinish }: Props) {
  const { isCompact, isShort } = useResponsive();
  const logoSize = isCompact || isShort ? 94 : 118;
  const opacity = useRef(new Animated.Value(1)).current;
  const exitScale = useRef(new Animated.Value(1)).current;
  const bgScale = useRef(new Animated.Value(1.06)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textTranslate = useRef(new Animated.Value(16)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    if (!visible) return;

    opacity.setValue(1);
    exitScale.setValue(1);
    bgScale.setValue(1.06);
    logoScale.setValue(0.8);
    logoOpacity.setValue(0);
    textTranslate.setValue(16);
    textOpacity.setValue(0);
    progress.setValue(0);

    Animated.parallel([
      Animated.timing(bgScale, {
        toValue: 1,
        duration: 1850,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6.5,
        tension: 52,
        useNativeDriver: useNative,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.sequence([
        Animated.delay(140),
        Animated.parallel([
          Animated.timing(textTranslate, {
            toValue: 0,
            duration: 500,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: useNative,
          }),
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 500,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: useNative,
          }),
        ]),
      ]),
      Animated.timing(progress, {
        toValue: 1,
        duration: 1480,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 440,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(exitScale, {
          toValue: 1.03,
          duration: 440,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]).start(({ finished }) => {
        if (finished) onFinish();
      });
    }, 1580);

    return () => clearTimeout(timer);
  }, [
    visible,
    onFinish,
    opacity,
    exitScale,
    bgScale,
    logoScale,
    logoOpacity,
    textTranslate,
    textOpacity,
    progress,
    useNative,
  ]);

  if (!visible) return null;

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const webFullScreen: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <Animated.View
      style={[
        styles.overlay,
        webFullScreen,
        {
          opacity,
          transform: [{ scale: exitScale }],
        },
      ]}
    >
      <Animated.View style={[styles.bgMotionWrap, { transform: [{ scale: bgScale }] }]}>
        <ImageBackground source={HERO_BANNER} resizeMode="cover" style={styles.bgImage} />
      </Animated.View>

      <View style={styles.scrim} />

      <View style={[styles.contentLayer, isShort && { paddingVertical: 40 }]}>
        <View style={styles.center}>
          <Animated.View
            style={[
              styles.logoGlassHalo,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <View
              style={[
                styles.logoFrame,
                {
                  width: logoSize,
                  height: logoSize,
                  borderRadius: Math.round(logoSize * 0.25),
                },
              ]}
            >
              <Image source={LOGO_IMAGE} style={styles.logo} resizeMode="cover" />
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.textBlock,
              {
                opacity: textOpacity,
                transform: [{ translateY: textTranslate }],
              },
            ]}
          >
            <Text style={[styles.brand, isCompact && { fontSize: 28 }]}>Priozen</Text>
            <Text style={[styles.tagline, isCompact && { fontSize: 13.5, textAlign: 'center' }]}>
              Clarity, priority & calm reminders
            </Text>
          </Animated.View>
        </View>

        <View style={styles.footer}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: barWidth }]} />
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    overflow: 'hidden',
    backgroundColor: '#0B245B',
  },
  bgMotionWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  bgImage: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 18, 48, 0.24)',
  },
  contentLayer: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 28,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  logoGlassHalo: {
    padding: 9,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.78)',
    borderLeftColor: 'rgba(255, 255, 255, 0.48)',
    borderRightColor: 'rgba(255, 255, 255, 0.24)',
    borderBottomColor: 'rgba(255, 255, 255, 0.24)',
    shadowColor: '#00153A',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 14,
  },
  logoFrame: {
    width: 118,
    height: 118,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#EBF3FF',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  textBlock: {
    alignItems: 'center',
    gap: 6,
  },
  brand: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 34,
    letterSpacing: 0.4,
    color: '#FFFFFF',
  },
  tagline: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 15,
    color: 'rgba(240, 246, 255, 0.88)',
  },
  footer: {
    width: '100%',
    maxWidth: 180,
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 3.5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
});
