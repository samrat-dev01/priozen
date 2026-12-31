import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTodos } from '../context/TodoContext';
import {
  computeTaskStats,
  filterTodos,
  groupTodosIntoSections,
} from '../utils/taskHelpers';
import { getGreeting } from '../utils/date';
import { FilterBar } from '../components/FilterBar';
import { FilterSheet } from '../components/FilterSheet';
import { QuickAddBar } from '../components/QuickAddBar';
import { TaskCard } from '../components/TaskCard';
import { GlassSurface } from '../components/GlassSurface';
import { AnimatedProgressBar, FadeInItem } from '../components/Motion';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

const LOGO_IMAGE = require('../../assets/priozen-logo.jpg');
const EMPTY_ILLUSTRATION = require('../../assets/empty-state.jpg');

export function TasksScreen() {
  const {
    theme,
    todos,
    tagsById,
    filters,
    settings,
    setFilters,
    resetFilters,
    openNewTaskEditor,
    clearCompleted,
  } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, isCompact, dockClearance, fs } = useResponsive();
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const stats = useMemo(() => computeTaskStats(todos), [todos]);
  const filtered = useMemo(
    () => filterTodos(todos, filters, tagsById),
    [todos, filters, tagsById],
  );
  const sections = useMemo(
    () => groupTodosIntoSections(filtered, filters.sortBy),
    [filtered, filters.sortBy],
  );

  const todayFormatted = new Date().toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const applyQuickStatus = (status: 'today' | 'overdue' | 'active') => {
    setFilters((prev) => ({
      ...prev,
      status: prev.status === status ? 'active' : status,
      priorities: [],
      onlyWithReminder: false,
    }));
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 12) + dockClearance }}
        keyboardShouldPersistTaps="handled"
      >
        {/* iOS 26 Liquid Glass Hero Header */}
        <View style={[styles.headerWrap, { paddingHorizontal: gutter }]}>
          <GlassSurface
            variant="regular"
            borderRadius={isCompact ? 24 : 28}
            contentStyle={[
              styles.headerCardInner,
              isCompact && { paddingHorizontal: 13, paddingTop: 13, paddingBottom: 12 },
            ]}
          >
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.brandRow}>
                  <Image source={LOGO_IMAGE} style={styles.logoImg} resizeMode="cover" />
                  <Text style={[styles.brandText, { color: theme.primary }]}>PRIOZEN</Text>
                </View>
                <Text
                  style={[styles.greeting, { color: theme.text, fontSize: fs(28, 22) }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {getGreeting()}
                </Text>
                <Text style={[styles.dateText, { color: theme.textSecondary, fontSize: fs(13.5, 12) }]}>
                  {todayFormatted}
                </Text>
              </View>

              <GlassSurface
                variant="subtle"
                borderRadius={isCompact ? 16 : 20}
                contentStyle={[
                  styles.progressBadgeInner,
                  isCompact && { width: 54, height: 54 },
                ]}
              >
                <Text
                  style={[styles.progressPercent, { color: theme.primary, fontSize: fs(18, 15) }]}
                >
                  {stats.completionRate}%
                </Text>
                <Text style={[styles.progressSub, { color: theme.textMuted }]}>done</Text>
              </GlassSurface>
            </View>

            <View style={styles.progressStripWrap}>
              <AnimatedProgressBar
                percent={stats.completionRate}
                trackColor={
                  theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,122,255,0.12)'
                }
                fillColor={theme.primary}
                height={4.5}
              />
              <Text style={[styles.progressMeta, { color: theme.textSecondary }]}>
                {stats.completed} of {stats.total} done
              </Text>
            </View>
          </GlassSurface>
        </View>

        {/* Quick capture glass bar */}
        <QuickAddBar />

        {/* Tappable Liquid Glass stat tiles */}
        <View style={[styles.statsRow, { paddingHorizontal: gutter, gap: isCompact ? 6 : 8 }]}>
          <Pressable onPress={() => applyQuickStatus('today')} style={{ flex: 1 }}>
            <GlassSurface
              variant={filters.status === 'today' ? 'strong' : 'regular'}
              borderRadius={isCompact ? 16 : 20}
              accentBorderColor={filters.status === 'today' ? theme.primary : undefined}
              contentStyle={[styles.statInner, isCompact && { paddingVertical: 9 }]}
            >
              <Text style={[styles.statValue, { color: theme.primary, fontSize: fs(19, 16) }]}>
                {stats.today}
              </Text>
              <Text
                style={[styles.statLabel, { color: theme.textSecondary, fontSize: fs(11, 9.5) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Today
              </Text>
            </GlassSurface>
          </Pressable>

          <Pressable onPress={() => applyQuickStatus('overdue')} style={{ flex: 1 }}>
            <GlassSurface
              variant={filters.status === 'overdue' ? 'strong' : 'regular'}
              borderRadius={isCompact ? 16 : 20}
              accentBorderColor={filters.status === 'overdue' ? theme.danger : undefined}
              contentStyle={[styles.statInner, isCompact && { paddingVertical: 9 }]}
            >
              <Text
                style={[
                  styles.statValue,
                  { color: stats.overdue > 0 ? theme.danger : theme.text, fontSize: fs(19, 16) },
                ]}
              >
                {stats.overdue}
              </Text>
              <Text
                style={[styles.statLabel, { color: theme.textSecondary, fontSize: fs(11, 9.5) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Overdue
              </Text>
            </GlassSurface>
          </Pressable>

          <Pressable
            onPress={() =>
              setFilters((prev) => ({
                ...prev,
                status: 'active',
                priorities:
                  prev.priorities.length === 1 && prev.priorities[0] === 'urgent'
                    ? []
                    : ['urgent'],
              }))
            }
            style={{ flex: 1 }}
          >
            <GlassSurface
              variant={
                filters.priorities.length === 1 && filters.priorities[0] === 'urgent'
                  ? 'strong'
                  : 'regular'
              }
              borderRadius={isCompact ? 16 : 20}
              accentBorderColor={
                filters.priorities.length === 1 && filters.priorities[0] === 'urgent'
                  ? theme.priority.urgent.main
                  : undefined
              }
              contentStyle={[styles.statInner, isCompact && { paddingVertical: 9 }]}
            >
              <Text
                style={[
                  styles.statValue,
                  { color: theme.priority.urgent.main, fontSize: fs(19, 16) },
                ]}
              >
                {stats.urgentActive}
              </Text>
              <Text
                style={[styles.statLabel, { color: theme.textSecondary, fontSize: fs(11, 9.5) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Urgent
              </Text>
            </GlassSurface>
          </Pressable>

          <Pressable
            onPress={() =>
              setFilters((prev) => ({
                ...prev,
                status: 'active',
                onlyWithReminder: !prev.onlyWithReminder,
              }))
            }
            style={{ flex: 1 }}
          >
            <GlassSurface
              variant={filters.onlyWithReminder ? 'strong' : 'regular'}
              borderRadius={isCompact ? 16 : 20}
              accentBorderColor={filters.onlyWithReminder ? theme.primary : undefined}
              contentStyle={[styles.statInner, isCompact && { paddingVertical: 9 }]}
            >
              <Text style={[styles.statValue, { color: theme.text, fontSize: fs(19, 16) }]}>
                {stats.withUpcomingReminder}
              </Text>
              <Text
                style={[styles.statLabel, { color: theme.textSecondary, fontSize: fs(11, 9.5) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Alerts
              </Text>
            </GlassSurface>
          </Pressable>
        </View>

        {/* Search & Filter chips */}
        <FilterBar onOpenFilterSheet={() => setFilterSheetOpen(true)} />

        {filters.status === 'completed' && filtered.length > 0 ? (
          <View style={styles.clearBar}>
            <Text style={[styles.clearInfo, { color: theme.textSecondary }]}>
              {filtered.length} completed task{filtered.length === 1 ? '' : 's'}
            </Text>
            <Pressable
              onPress={clearCompleted}
              style={[styles.clearBtn, { backgroundColor: theme.dangerSoft }]}
            >
              <Ionicons name="trash-outline" size={14} color={theme.danger} />
              <Text style={[styles.clearBtnText, { color: theme.danger }]}>Clear all</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Grouped task sections */}
        <View style={[styles.listWrap, { paddingHorizontal: gutter }]}>
          {sections.length === 0 ? (
            <GlassSurface
              variant="regular"
              borderRadius={isCompact ? 22 : 26}
              contentStyle={[styles.emptyCardInner, isCompact && { padding: 20 }]}
            >
              <View
                style={[
                  styles.emptyArtWrap,
                  isCompact && { width: 96, height: 96, borderRadius: 22 },
                ]}
              >
                <Image source={EMPTY_ILLUSTRATION} style={styles.emptyArt} resizeMode="cover" />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                {todos.length === 0 ? 'All caught up' : 'No tasks match your filters'}
              </Text>
              <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
                {todos.length === 0
                  ? 'Tap + in the floating dock to create a task with priority and reminder.'
                  : 'Try clearing search or resetting your active filter chips.'}
              </Text>
              <Pressable
                onPress={todos.length === 0 ? () => openNewTaskEditor() : () => resetFilters()}
                style={[
                  styles.emptyBtn,
                  {
                    backgroundColor: theme.primaryGlass,
                    borderColor: 'rgba(255,255,255,0.48)',
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={styles.emptyBtnText}>
                  {todos.length === 0 ? 'Create Task' : 'Reset Filters'}
                </Text>
              </Pressable>
            </GlassSurface>
          ) : (
            sections.map((section) => {
              const toneColor =
                section.tone === 'danger'
                  ? theme.danger
                  : section.tone === 'success'
                    ? theme.success
                    : section.tone === 'primary'
                      ? theme.primary
                      : theme.textSecondary;

              return (
                <View key={section.key} style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <View style={[styles.sectionDot, { backgroundColor: toneColor }]} />
                    <Text style={[styles.sectionTitle, { color: toneColor }]}>
                      {section.title}
                    </Text>
                    <View style={[styles.countPill, { backgroundColor: theme.glassFill }]}>
                      <Text style={[styles.countText, { color: theme.textSecondary }]}>
                        {section.items.length}
                      </Text>
                    </View>
                  </View>

                  {section.items.map((todo, idx) => (
                    <FadeInItem key={`${todo.id}-${settings.taskViewMode}`} index={idx}>
                      <TaskCard todo={todo} />
                    </FadeInItem>
                  ))}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <FilterSheet visible={filterSheetOpen} onClose={() => setFilterSheetOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    marginBottom: 12,
  },
  headerCardInner: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 5,
  },
  logoImg: {
    width: 24,
    height: 24,
    borderRadius: 7,
  },
  brandText: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11.5,
    letterSpacing: 0.4,
  },
  greeting: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 28,
    letterSpacing: 0.4,
  },
  dateText: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13.5,
    marginTop: 1,
  },
  progressBadgeInner: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 18,
  },
  progressSub: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11,
  },
  progressStripWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressStripTrack: {
    flex: 1,
    height: 4.5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressStripFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressMeta: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11.5,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 13,
  },
  statInner: {
    paddingVertical: 11,
    alignItems: 'center',
    gap: 1,
  },
  statValue: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 19,
  },
  statLabel: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11,
  },
  clearBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 14,
  },
  clearInfo: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  clearBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  listWrap: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionBlock: {
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 9,
    paddingHorizontal: 4,
  },
  sectionDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  countPill: {
    paddingHorizontal: 8,
    paddingVertical: 1.5,
    borderRadius: 999,
  },
  countText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11,
  },
  emptyCardInner: {
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyArtWrap: {
    width: 122,
    height: 122,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#F4F7FC',
    marginBottom: 4,
  },
  emptyArt: {
    width: '100%',
    height: '100%',
  },
  emptyTitle: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 18,
  },
  emptyDesc: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 6,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  emptyBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
