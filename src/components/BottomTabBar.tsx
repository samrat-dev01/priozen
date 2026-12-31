import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabId } from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { GlassSurface } from './GlassSurface';
import { FONT_FAMILY } from '../theme/typography';

const TABS: {
  id: TabId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'tasks', label: 'Tasks', icon: 'checkmark-circle-outline', activeIcon: 'checkmark-circle' },
  { id: 'schedule', label: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
  { id: 'insights', label: 'Insights', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline', activeIcon: 'settings' },
];

function TabPill({
  tab,
  active,
  onPress,
}: {
  tab: (typeof TABS)[number];
  active: boolean;
  onPress: () => void;
}) {
  const { theme } = useTodos();
  const scale = useRef(new Animated.Value(active ? 1 : 0.96)).current;
  const iconBounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: active ? 1 : 0.97,
      friction: 7,
      tension: 120,
      useNativeDriver: false,
    }).start();
    if (active) {
      iconBounce.setValue(0.84);
      Animated.spring(iconBounce, {
        toValue: 1,
        friction: 5.5,
        tension: 160,
        useNativeDriver: false,
      }).start();
    }
  }, [active, scale, iconBounce]);

  return (
    <Pressable
      onPress={onPress}
      style={{ flex: 1 }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Animated.View
        style={[
          styles.tabItem,
          { transform: [{ scale }] },
          active && {
            backgroundColor: theme.glassActiveLens,
            shadowColor: theme.glassShadow,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: theme.isDark ? 0.35 : 0.12,
            shadowRadius: 8,
            elevation: 2,
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: iconBounce }] }}>
          <Ionicons
            name={active ? tab.activeIcon : tab.icon}
            size={21}
            color={active ? theme.primary : theme.textSecondary}
          />
        </Animated.View>
        <Text
          style={[
            styles.tabLabel,
            {
              color: active ? theme.primary : theme.textSecondary,
              fontFamily: active ? FONT_FAMILY.bold : FONT_FAMILY.medium,
            },
          ]}
        >
          {tab.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/**
 * Authentic iOS 26 floating Liquid Glass capsule tab bar + detached circular glass "+" button.
 */
export function BottomTabBar() {
  const { activeTab, setActiveTab, openNewTaskEditor } = useTodos();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.dockWrap,
        {
          bottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {/* Main floating frosted glass tab capsule */}
      <GlassSurface
        variant="capsule"
        borderRadius={34}
        style={styles.capsuleOuter}
        contentStyle={styles.capsuleInner}
      >
        {TABS.map((tab) => (
          <TabPill
            key={tab.id}
            tab={tab}
            active={activeTab === tab.id}
            onPress={() => setActiveTab(tab.id)}
          />
        ))}
      </GlassSurface>

      {/* Detached iOS 26 circular Liquid Glass compose button */}
      <Pressable
        onPress={() => openNewTaskEditor()}
        style={({ pressed }) => [
          styles.fabPressable,
          { transform: [{ scale: pressed ? 0.92 : 1 }] },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Add new task"
      >
        <GlassSurface
          variant="tinted"
          borderRadius={30}
          style={styles.fabGlass}
          contentStyle={styles.fabContent}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </GlassSurface>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dockWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 50,
  },
  capsuleOuter: {
    flex: 1,
  },
  capsuleInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    gap: 2,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 28,
    gap: 2,
  },
  tabLabel: {
    fontSize: 10.5,
    letterSpacing: 0.4,
  },
  fabPressable: {
    width: 60,
    height: 60,
  },
  fabGlass: {
    width: 60,
    height: 60,
  },
  fabContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
