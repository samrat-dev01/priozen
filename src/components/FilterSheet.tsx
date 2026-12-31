import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  PRIORITY_META,
  Priority,
  SortOption,
  StatusFilter,
} from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { filterTodos, getActiveFilterCount } from '../utils/taskHelpers';
import { GlassToggle } from './GlassToggle';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'today', label: 'Today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Done' },
  { id: 'all', label: 'All' },
];

const SORT_OPTIONS: {
  id: SortOption;
  label: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'smart', label: 'Smart Focus', desc: 'Overdue, today, then priority', icon: 'sparkles-outline' },
  { id: 'priority', label: 'Priority', desc: 'Urgent down to low', icon: 'flag-outline' },
  { id: 'due', label: 'Due & Reminder', desc: 'Soonest scheduled first', icon: 'time-outline' },
  { id: 'created', label: 'Recently Added', desc: 'Newest tasks first', icon: 'calendar-outline' },
  { id: 'title', label: 'Alphabetical', desc: 'Sorted A to Z', icon: 'text-outline' },
];

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

export function FilterSheet({ visible, onClose }: Props) {
  const { theme, todos, tags, tagsById, filters, setFilters, resetFilters } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, isShort } = useResponsive();
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetY = useRef(new Animated.Value(48)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    if (!visible) return;
    backdropOpacity.setValue(0);
    sheetY.setValue(48);
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.spring(sheetY, {
        toValue: 0,
        friction: 8.5,
        tension: 78,
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [visible, backdropOpacity, sheetY, useNative]);

  const matchCount = useMemo(
    () => filterTodos(todos, filters, tagsById).length,
    [todos, filters, tagsById],
  );
  const activeCount = getActiveFilterCount(filters);
  const hasAnyFilter =
    activeCount > 0 || filters.status !== 'active' || filters.sortBy !== 'smart';

  const dividerColor = theme.isDark
    ? 'rgba(255, 255, 255, 0.10)'
    : 'rgba(47, 54, 66, 0.08)';

  const glassGroupStyle: ViewStyle = {
    backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.62)',
    borderTopColor: theme.glassSpecularTop,
    borderLeftColor: theme.glassSpecularSide,
    borderRightColor: theme.glassBorder,
    borderBottomColor: theme.glassBorder,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  };

  const webSheetStyle: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(36px) saturate(210%)',
          WebkitBackdropFilter: 'blur(36px) saturate(210%)',
          boxShadow: theme.isDark
            ? '0 -12px 44px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.22)'
            : '0 -12px 40px rgba(18,48,102,0.16), inset 0 1.5px 0 rgba(255,255,255,0.92)',
        } as unknown as ViewStyle)
      : undefined;

  const webBackdropStyle: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        } as unknown as ViewStyle)
      : undefined;

  const togglePriority = (priority: Priority) => {
    setFilters((prev) => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter((p) => p !== priority)
        : [...prev.priorities, priority],
    }));
  };

  const toggleTag = (tagId: string) => {
    setFilters((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={{ flex: 1, opacity: backdropOpacity }}>
        <Pressable
          style={[
            styles.backdrop,
            {
              backgroundColor: theme.isDark
                ? 'rgba(4, 8, 18, 0.56)'
                : 'rgba(20, 38, 72, 0.24)',
            },
            webBackdropStyle,
          ]}
          onPress={onClose}
        >
          <Animated.View style={[styles.sheetAlign, { transform: [{ translateY: sheetY }] }]}>
          <Pressable
            style={[
              styles.sheet,
              webSheetStyle,
              {
                maxHeight: isShort ? '92%' : '88%',
                paddingHorizontal: gutter,
                backgroundColor: theme.isDark
                  ? 'rgba(18, 26, 46, 0.62)'
                  : 'rgba(218, 232, 250, 0.80)',
                borderTopColor: theme.glassSpecularTop,
                borderLeftColor: theme.glassSpecularSide,
                borderRightColor: theme.glassBorder,
                paddingBottom: Math.max(insets.bottom, 16),
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            {Platform.OS !== 'web' ? (
              <BlurView
                intensity={84}
                tint={theme.glassBlurTint}
                style={StyleSheet.absoluteFill}
              />
            ) : null}

            {/* Top sheen */}
            <View
              pointerEvents="none"
              style={[
                styles.sheetSheen,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(255,255,255,0.34)',
                },
              ]}
            />

            {/* Grab handle */}
            <View
              style={[
                styles.handle,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.28)'
                    : 'rgba(47,54,66,0.20)',
                },
              ]}
            />

            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.headerTitle, { color: theme.text }]}>Filters & Sort</Text>
              <View style={styles.headerActions}>
                {hasAnyFilter ? (
                  <Pressable
                    onPress={resetFilters}
                    style={[
                      styles.resetPill,
                      {
                        backgroundColor: theme.dangerSoft,
                        borderColor: `${theme.danger}33`,
                      },
                    ]}
                    hitSlop={6}
                  >
                    <Text style={[styles.resetText, { color: theme.danger }]}>Reset</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={onClose}
                  style={[
                    styles.closeCircle,
                    {
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.12)'
                        : 'rgba(47,54,66,0.08)',
                    },
                  ]}
                  hitSlop={6}
                  accessibilityLabel="Close filters"
                >
                  <Ionicons name="close" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
              {/* Status */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Status</Text>
                <View style={[glassGroupStyle, styles.groupPad]}>
                  <View style={styles.wrapRow}>
                    {STATUS_OPTIONS.map((opt) => {
                      const active = filters.status === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setFilters((prev) => ({ ...prev, status: opt.id }))}
                          style={[
                            styles.pill,
                            {
                              backgroundColor: active
                                ? theme.primaryGlass
                                : theme.isDark
                                  ? 'rgba(255,255,255,0.06)'
                                  : 'rgba(255,255,255,0.46)',
                              borderColor: active
                                ? 'rgba(255,255,255,0.48)'
                                : theme.glassSpecularSide,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.pillText,
                              {
                                color: active ? '#FFFFFF' : theme.textSecondary,
                                fontFamily: active ? FONT_FAMILY.medium : FONT_FAMILY.regular,
                              },
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>

              {/* Priority */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Priority</Text>
                <View style={[glassGroupStyle, styles.groupPad]}>
                  <View style={styles.wrapRow}>
                    {PRIORITIES.map((priority) => {
                      const active = filters.priorities.includes(priority);
                      const pColor = theme.priority[priority];
                      return (
                        <Pressable
                          key={priority}
                          onPress={() => togglePriority(priority)}
                          style={[
                            styles.pill,
                            {
                              backgroundColor: active
                                ? pColor.soft
                                : theme.isDark
                                  ? 'rgba(255,255,255,0.06)'
                                  : 'rgba(255,255,255,0.46)',
                              borderColor: active ? `${pColor.main}88` : theme.glassSpecularSide,
                            },
                          ]}
                        >
                          <Ionicons
                            name={PRIORITY_META[priority].icon as keyof typeof Ionicons.glyphMap}
                            size={14}
                            color={pColor.main}
                          />
                          <Text
                            style={[
                              styles.pillText,
                              {
                                color: active ? pColor.text : theme.textSecondary,
                                fontFamily: active ? FONT_FAMILY.medium : FONT_FAMILY.regular,
                              },
                            ]}
                          >
                            {PRIORITY_META[priority].label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>

              {/* Categories / Tags */}
              {tags.length > 0 ? (
                <View style={styles.section}>
                  <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Tags</Text>
                  <View style={[glassGroupStyle, styles.groupPad]}>
                    <View style={styles.wrapRow}>
                      {tags.map((tag) => {
                        const active = filters.tagIds.includes(tag.id);
                        return (
                          <Pressable
                            key={tag.id}
                            onPress={() => toggleTag(tag.id)}
                            style={[
                              styles.pill,
                              {
                                backgroundColor: active
                                  ? `${tag.color}24`
                                  : theme.isDark
                                    ? 'rgba(255,255,255,0.06)'
                                    : 'rgba(255,255,255,0.46)',
                                borderColor: active ? `${tag.color}88` : theme.glassSpecularSide,
                              },
                            ]}
                          >
                            <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                            <Text
                              style={[
                                styles.pillText,
                                {
                                  color: active ? tag.color : theme.textSecondary,
                                  fontFamily: active ? FONT_FAMILY.medium : FONT_FAMILY.regular,
                                },
                              ]}
                            >
                              {tag.name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </View>
              ) : null}

              {/* Quick options */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Options</Text>
                <View style={glassGroupStyle}>
                  <View style={styles.toggleRow}>
                    <View style={styles.toggleTextWrap}>
                      <Text style={[styles.rowTitle, { color: theme.text }]}>
                        Only with reminders
                      </Text>
                      <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
                        Tasks with an active alert scheduled
                      </Text>
                    </View>
                    <GlassToggle
                      value={filters.onlyWithReminder}
                      onValueChange={(v) =>
                        setFilters((prev) => ({ ...prev, onlyWithReminder: v }))
                      }
                      accessibilityLabel="Only show tasks with reminders"
                    />
                  </View>

                  <View style={[styles.hairline, { backgroundColor: dividerColor }]} />

                  <View style={styles.toggleRow}>
                    <View style={styles.toggleTextWrap}>
                      <Text style={[styles.rowTitle, { color: theme.text }]}>
                        Pinned tasks only
                      </Text>
                      <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
                        Focus on items pinned to the top
                      </Text>
                    </View>
                    <GlassToggle
                      value={filters.onlyPinned}
                      onValueChange={(v) =>
                        setFilters((prev) => ({ ...prev, onlyPinned: v }))
                      }
                      accessibilityLabel="Show pinned tasks only"
                    />
                  </View>
                </View>
              </View>

              {/* Sort By — grouped iOS 26 card with hairline dividers */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Sort by</Text>
                <View style={glassGroupStyle}>
                  {SORT_OPTIONS.map((opt, idx) => {
                    const active = filters.sortBy === opt.id;
                    return (
                      <React.Fragment key={opt.id}>
                        {idx > 0 ? (
                          <View style={[styles.hairlineIndent, { backgroundColor: dividerColor }]} />
                        ) : null}
                        <Pressable
                          onPress={() => setFilters((prev) => ({ ...prev, sortBy: opt.id }))}
                          style={({ pressed }) => [
                            styles.sortRow,
                            {
                              backgroundColor: active
                                ? theme.isDark
                                  ? 'rgba(59, 156, 255, 0.14)'
                                  : 'rgba(0, 122, 255, 0.08)'
                                : pressed
                                  ? theme.surfaceAlt
                                  : 'transparent',
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.sortIconBadge,
                              {
                                backgroundColor: active
                                  ? theme.primarySoft
                                  : theme.isDark
                                    ? 'rgba(255,255,255,0.08)'
                                    : 'rgba(47,54,66,0.06)',
                              },
                            ]}
                          >
                            <Ionicons
                              name={opt.icon}
                              size={16}
                              color={active ? theme.primary : theme.textSecondary}
                            />
                          </View>

                          <View style={{ flex: 1 }}>
                            <Text
                              style={[
                                styles.rowTitle,
                                {
                                  color: active ? theme.primary : theme.text,
                                  fontFamily: active ? FONT_FAMILY.medium : FONT_FAMILY.regular,
                                },
                              ]}
                            >
                              {opt.label}
                            </Text>
                            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
                              {opt.desc}
                            </Text>
                          </View>

                          {active ? (
                            <Ionicons name="checkmark" size={19} color={theme.primary} />
                          ) : null}
                        </Pressable>
                      </React.Fragment>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            {/* Floating glass CTA */}
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.applyBtn,
                {
                  backgroundColor: theme.primaryGlass,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <Text style={styles.applyText}>
                Show {matchCount} {matchCount === 1 ? 'task' : 'tasks'}
              </Text>
            </Pressable>
          </Pressable>
        </Animated.View>
      </Pressable>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetAlign: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    overflow: 'hidden',
  },
  sheetSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 18,
    letterSpacing: 0.4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resetPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  resetText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: 16,
    paddingBottom: 16,
  },
  section: {
    gap: 7,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
    letterSpacing: 0.4,
    paddingHorizontal: 4,
  },
  groupPad: {
    padding: 12,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 12.5,
    letterSpacing: 0.4,
  },
  tagDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  toggleTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13.5,
    letterSpacing: 0.4,
  },
  rowDesc: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 11.5,
    letterSpacing: 0.4,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 14,
  },
  hairlineIndent: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
    marginRight: 14,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 11,
  },
  sortIconBadge: {
    width: 31,
    height: 31,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtn: {
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.48)',
    alignItems: 'center',
  },
  applyText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 14,
    letterSpacing: 0.4,
    color: '#FFFFFF',
  },
});
