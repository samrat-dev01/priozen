import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { TodoProvider, useTodos } from './src/context/TodoContext';
import { TasksScreen } from './src/screens/TasksScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { InsightsScreen } from './src/screens/InsightsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { BottomTabBar } from './src/components/BottomTabBar';
import { TaskEditorModal } from './src/components/TaskEditorModal';
import { UndoToast } from './src/components/UndoToast';
import { SplashScreen } from './src/components/SplashScreen';
import { ScreenTransition } from './src/components/Motion';

const APP_BG_LIGHT = require('./assets/app-bg-light.jpg');
const APP_BG_DARK = require('./assets/app-bg-dark.jpg');

function PriozenShell() {
  const { hydrated, theme, activeTab, splashVisible, hideSplash } = useTodos();

  if (!hydrated) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.outerBackdrop,
        { backgroundColor: Platform.OS === 'web' ? theme.outerBg : theme.bg },
      ]}
    >
      <View
        style={[
          styles.appFrame,
          {
            backgroundColor: theme.bg,
            borderColor: theme.glassBorder,
          },
        ]}
      >
        <ImageBackground
          source={theme.isDark ? APP_BG_DARK : APP_BG_LIGHT}
          resizeMode="cover"
          style={styles.bgFill}
        >
          {/* Ambient optical depth orbs give Light Mode glass crisp color separation */}
          {!theme.isDark ? (
            <View pointerEvents="none" style={styles.lightOrbsLayer}>
              <View style={[styles.orb, styles.orbBlue]} />
              <View style={[styles.orb, styles.orbLavender]} />
              <View style={[styles.orb, styles.orbCyan]} />
            </View>
          ) : null}

          <View
            pointerEvents="none"
            style={[
              styles.bgScrim,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(4, 8, 18, 0.38)'
                  : 'rgba(186, 208, 240, 0.24)',
              },
            ]}
          />
          <StatusBar style={splashVisible || theme.isDark ? 'light' : 'dark'} />
          <View style={styles.screenArea}>
            <ScreenTransition key={activeTab}>
              {activeTab === 'tasks' ? <TasksScreen /> : null}
              {activeTab === 'schedule' ? <ScheduleScreen /> : null}
              {activeTab === 'insights' ? <InsightsScreen /> : null}
              {activeTab === 'settings' ? <SettingsScreen /> : null}
            </ScreenTransition>
          </View>
          <UndoToast />
          <BottomTabBar />
          <TaskEditorModal />
        </ImageBackground>
      </View>

      {/* Mounted outside appFrame so splash fills 100% of the entire viewport */}
      <SplashScreen visible={splashVisible} onFinish={hideSplash} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.fontLoading}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <TodoProvider>
        <PriozenShell />
      </TodoProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fontLoading: {
    flex: 1,
    backgroundColor: '#0B245B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerBackdrop: {
    flex: 1,
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          borderLeftWidth: StyleSheet.hairlineWidth,
          borderRightWidth: StyleSheet.hairlineWidth,
        }
      : {}),
  },
  bgFill: {
    flex: 1,
  },
  lightOrbsLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbBlue: {
    width: 320,
    height: 320,
    top: -70,
    left: -90,
    backgroundColor: 'rgba(92, 160, 255, 0.34)',
  },
  orbLavender: {
    width: 300,
    height: 300,
    top: '34%',
    right: -110,
    backgroundColor: 'rgba(148, 134, 245, 0.26)',
  },
  orbCyan: {
    width: 320,
    height: 320,
    bottom: -90,
    left: -60,
    backgroundColor: 'rgba(94, 208, 238, 0.28)',
  },
  bgScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  screenArea: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
