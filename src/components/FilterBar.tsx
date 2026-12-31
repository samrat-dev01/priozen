import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  PRIORITY_META,
  Priority,
  StatusFilter,
} from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { getActiveFilterCount } from '../utils/taskHelpers';
import { GlassSurface } from './GlassSurface';
import { GlassInput } from './GlassInput';
import { animateNextLayout } from '../utils/motion';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

interface Props {
  onOpenFilterSheet: () => void;
}

const STATUS_CHIPS: { id: StatusFilter; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'today', label: 'Today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Done' },
  { id: 'all', label: 'All' },
];

const QUICK_PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

export function FilterBar({ onOpenFilterSheet }: Props) {
  const { theme, filters, settings, setFilters, resetFilters, updateSettings } = useTodos();
  const { gutter, isCompact: isSmallScreen } = useResponsive();
  const extraCount = getActiveFilterCount(filters);
  const isCompact = settings.taskViewMode === 'compact';
  const btnSize = isSmallScreen ? 38 : 42;

  const toggleViewMode = () => {
    animateNextLayout();
    updateSettings({ taskViewMode: isCompact ? 'detailed' : 'compact' });
  };

  const webChipBlur: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(22px) saturate(200%)',
          WebkitBackdropFilter: 'blur(22px) saturate(200%)',
        } as unknown as ViewStyle)
      : undefined;

  const togglePriority = (priority: Priority) => {
    setFilters((prev) => {
      const exists = prev.priorities.includes(priority);
      return {
        ...prev,
        priorities: exists
          ? prev.priorities.filter((p) => p !== priority)
          : [...prev.priorities, priority],
      };
    });
  };

  return (
    <View style={styles.wrapper}>
      {/* Glass search + Filters button */}
      <View style={[styles.searchRow, { paddingHorizontal: gutter, gap: isSmallScreen ? 6 : 8 }]}>
        <GlassInput
          value={filters.query}
          onChangeText={(text) => setFilters((prev) => ({ ...prev, query: text }))}
          placeholder={isSmallScreen ? 'Search tasks...' : 'Search tasks, notes, tags...'}
          returnKeyType="search"
          borderRadius={22}
          containerStyle={{ flex: 1, minHeight: btnSize }}
          leftSlot={(focused) => (
            <Ionicons
              name="search"
              size={16}
              color={focused ? theme.primary : theme.textMuted}
            />
          )}
          rightSlot={() =>
            filters.query.length > 0 ? (
              <Pressable
                onPress={() => setFilters((prev) => ({ ...prev, query: '' }))}
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={17} color={theme.textMuted} />
              </Pressable>
            ) : null
          }
        />

        <Pressable
          onPress={toggleViewMode}
          accessibilityLabel={`Switch to ${isCompact ? 'detailed' : 'compact'} list view`}
        >
          <GlassSurface
            variant={isCompact ? 'tinted' : 'regular'}
            borderRadius={btnSize / 2}
            style={{ width: btnSize, height: btnSize }}
            contentStyle={styles.filterInner}
          >
            <Ionicons
              name={isCompact ? 'reorder-three-outline' : 'albums-outline'}
              size={isSmallScreen ? 17 : 19}
              color={isCompact ? '#FFFFFF' : theme.textSecondary}
            />
          </GlassSurface>
        </Pressable>

        <Pressable onPress={onOpenFilterSheet} accessibilityLabel="Open filters and sorting">
          <GlassSurface
            variant={extraCount > 0 ? 'tinted' : 'regular'}
            borderRadius={btnSize / 2}
            style={{ width: btnSize, height: btnSize }}
            contentStyle={styles.filterInner}
          >
            <Ionicons
              name="options-outline"
              size={isSmallScreen ? 17 : 19}
              color={extraCount > 0 ? '#FFFFFF' : theme.textSecondary}
            />
            {extraCount > 0 ? (
              <View style={styles.badge}>
                <Text style={[styles.badgeText, { color: theme.primary }]}>{extraCount}</Text>
              </View>
            ) : null}
          </GlassSurface>
        </Pressable>
      </View>

      {/* Blurred translucent glass pill filter strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.chipsScroll, { paddingHorizontal: gutter }]}
      >
        {STATUS_CHIPS.map((chip) => {
          const active = filters.status === chip.id;
          return (
            <Pressable
              key={chip.id}
              onPress={() => setFilters((prev) => ({ ...prev, status: chip.id }))}
              style={[
                styles.chip,
                webChipBlur,
                {
                  backgroundColor: active ? theme.primaryGlass : theme.glassFill,
                  borderTopColor: active ? 'rgba(255,255,255,0.58)' : theme.glassSpecularTop,
                  borderLeftColor: active ? 'rgba(255,255,255,0.34)' : theme.glassSpecularSide,
                  borderRightColor: active ? 'rgba(255,255,255,0.2)' : theme.glassBorder,
                  borderBottomColor: active ? 'rgba(255,255,255,0.2)' : theme.glassBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {chip.label}
              </Text>
            </Pressable>
          );
        })}

        <View
          style={[
            styles.divider,
            { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(12,18,34,0.14)' },
          ]}
        />

        {QUICK_PRIORITIES.map((priority) => {
          const active = filters.priorities.includes(priority);
          const pColor = theme.priority[priority];
          return (
            <Pressable
              key={priority}
              onPress={() => togglePriority(priority)}
              style={[
                styles.chip,
                webChipBlur,
                {
                  backgroundColor: active ? pColor.soft : theme.glassFill,
                  borderTopColor: active ? `${pColor.main}AA` : theme.glassSpecularTop,
                  borderLeftColor: active ? `${pColor.main}88` : theme.glassSpecularSide,
                  borderRightColor: active ? `${pColor.main}66` : theme.glassBorder,
                  borderBottomColor: active ? `${pColor.main}66` : theme.glassBorder,
                },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: pColor.main }]} />
              <Text
                style={[
                  styles.chipText,
                  { color: active ? pColor.text : theme.textSecondary },
                ]}
              >
                {PRIORITY_META[priority].shortLabel}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() =>
            setFilters((prev) => ({ ...prev, onlyWithReminder: !prev.onlyWithReminder }))
          }
          style={[
            styles.chip,
            webChipBlur,
            {
              backgroundColor: filters.onlyWithReminder ? theme.primarySoft : theme.glassFill,
              borderTopColor: filters.onlyWithReminder ? `${theme.primary}AA` : theme.glassSpecularTop,
              borderLeftColor: filters.onlyWithReminder ? `${theme.primary}88` : theme.glassSpecularSide,
              borderRightColor: filters.onlyWithReminder ? `${theme.primary}66` : theme.glassBorder,
              borderBottomColor: filters.onlyWithReminder ? `${theme.primary}66` : theme.glassBorder,
            },
          ]}
        >
          <Ionicons
            name="notifications-outline"
            size={13}
            color={filters.onlyWithReminder ? theme.primary : theme.textSecondary}
          />
          <Text
            style={[
              styles.chipText,
              { color: filters.onlyWithReminder ? theme.primary : theme.textSecondary },
            ]}
          >
            Reminders
          </Text>
        </Pressable>

        {extraCount > 0 || filters.query.length > 0 || filters.status !== 'active' ? (
          <Pressable
            onPress={resetFilters}
            style={[
              styles.chip,
              webChipBlur,
              {
                backgroundColor: theme.dangerSoft,
                borderColor: `${theme.danger}55`,
              },
            ]}
          >
            <Ionicons name="refresh" size={13} color={theme.danger} />
            <Text style={[styles.chipText, { color: theme.danger }]}>Reset</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  searchBoxInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 14,
    paddingVertical: 0,
  },
  filterGlass: {
    width: 42,
    height: 42,
  },
  filterInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 9.5,
  },
  chipsScroll: {
    paddingHorizontal: 16,
    gap: 7,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  dot: {
    width: 6.5,
    height: 6.5,
    borderRadius: 3.5,
  },
  divider: {
    width: 1,
    height: 18,
    marginHorizontal: 2,
  },
});
