import React, { useMemo } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIORITY_META, Priority } from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { computeTaskStats } from '../utils/taskHelpers';
import { formatRelativeDateTime, formatTimeUntil } from '../utils/date';
import { GlassSurface } from '../components/GlassSurface';
import { AnimatedProgressBar, FadeInItem } from '../components/Motion';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

const HERO_BANNER = require('../../assets/hero-banner.jpg');
const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

export function InsightsScreen() {
  const {
    theme,
    todos,
    tags,
    settings,
    openEditTaskEditor,
    snoozeTodo,
    toggleTodoComplete,
  } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, cardPad, isCompact, dockClearance, fs } = useResponsive();

  const stats = useMemo(() => computeTaskStats(todos), [todos]);

  const upcomingReminders = useMemo(() => {
    return todos
      .filter((t) => !t.completed && t.reminderEnabled && t.reminderAt)
      .sort(
        (a, b) =>
          new Date(a.reminderAt as string).getTime() -
          new Date(b.reminderAt as string).getTime(),
      )
      .slice(0, 6);
  }, [todos]);

  const tagCounts = useMemo(() => {
    return tags
      .map((tag) => ({
        tag,
        active: todos.filter((t) => !t.completed && t.tagIds.includes(tag.id)).length,
        total: todos.filter((t) => t.tagIds.includes(tag.id)).length,
      }))
      .sort((a, b) => b.active - a.active);
  }, [tags, todos]);

  const maxPriority = Math.max(1, ...Object.values(stats.byPriority));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: gutter,
            paddingBottom: Math.max(insets.bottom, 12) + dockClearance,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text, fontSize: fs(28, 22) }]}>Insights</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary, fontSize: fs(13.5, 12) }]}>
            Focus metrics & upcoming reminder queue
          </Text>
        </View>

        {/* Sapphire iOS 26 Liquid Glass Hero Banner */}
        <ImageBackground
          source={HERO_BANNER}
          resizeMode="cover"
          imageStyle={styles.heroCardImg}
          style={[
            styles.heroCard,
            isCompact && { padding: 16 },
            { shadowColor: theme.glassShadow },
          ]}
        >
          <View style={styles.heroScrim} />
          <View style={{ flex: 1, gap: 4, paddingRight: 8 }}>
            <Text style={styles.heroLabel}>OVERALL COMPLETION</Text>
            <Text style={[styles.heroValue, { fontSize: fs(40, 32) }]}>
              {stats.completionRate}%
            </Text>
            <Text style={[styles.heroSub, { fontSize: fs(13, 11.5) }]}>
              {stats.completed} of {stats.total} completed · {stats.completedToday} today
            </Text>
          </View>
          <View style={[styles.heroIconWrap, isCompact && { width: 46, height: 46, borderRadius: 15 }]}>
            <Ionicons name="trophy-outline" size={isCompact ? 22 : 28} color="#FFFFFF" />
          </View>
        </ImageBackground>

        {/* Glass KPI Row */}
        <View style={[styles.kpiRow, isCompact && { gap: 7 }]}>
          <GlassSurface variant="regular" borderRadius={20} style={{ flex: 1 }} contentStyle={styles.kpiInner}>
            <Text style={[styles.kpiVal, { color: theme.text, fontSize: fs(22, 18) }]}>{stats.active}</Text>
            <Text
              style={[styles.kpiLabel, { color: theme.textSecondary, fontSize: fs(11.5, 10) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              Active
            </Text>
          </GlassSurface>
          <GlassSurface variant="regular" borderRadius={20} style={{ flex: 1 }} contentStyle={styles.kpiInner}>
            <Text style={[styles.kpiVal, { color: theme.danger, fontSize: fs(22, 18) }]}>{stats.overdue}</Text>
            <Text
              style={[styles.kpiLabel, { color: theme.textSecondary, fontSize: fs(11.5, 10) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              Overdue
            </Text>
          </GlassSurface>
          <GlassSurface variant="regular" borderRadius={20} style={{ flex: 1 }} contentStyle={styles.kpiInner}>
            <Text style={[styles.kpiVal, { color: theme.primary, fontSize: fs(22, 18) }]}>
              {stats.withUpcomingReminder}
            </Text>
            <Text
              style={[styles.kpiLabel, { color: theme.textSecondary, fontSize: fs(11.5, 10) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              Scheduled
            </Text>
          </GlassSurface>
        </View>

        {/* Priority distribution */}
        <GlassSurface
          variant="regular"
          borderRadius={24}
          contentStyle={[styles.cardInner, { padding: cardPad }]}
        >
          <Text style={[styles.cardTitle, { color: theme.text }]}>Active by Priority</Text>
          <View style={styles.barsWrap}>
            {PRIORITIES.map((priority, idx) => {
              const count = stats.byPriority[priority];
              const pct = count === 0 ? 0 : Math.max(8, (count / maxPriority) * 100);
              const pColor = theme.priority[priority];
              return (
                <FadeInItem key={priority} index={idx} style={styles.barRow}>
                  <View style={[styles.barLabelCol, isCompact && { width: 68 }]}>
                    <Ionicons
                      name={PRIORITY_META[priority].icon as keyof typeof Ionicons.glyphMap}
                      size={14}
                      color={pColor.main}
                    />
                    <Text
                      style={[styles.barLabel, { color: theme.textSecondary, fontSize: fs(13, 11.5) }]}
                      numberOfLines={1}
                    >
                      {PRIORITY_META[priority].label}
                    </Text>
                  </View>
                  <AnimatedProgressBar
                    percent={pct}
                    trackColor={theme.surfaceAlt}
                    fillColor={pColor.main}
                    height={8}
                  />
                  <Text style={[styles.barCount, { color: theme.text }]}>{count}</Text>
                </FadeInItem>
              );
            })}
          </View>
        </GlassSurface>

        {/* Upcoming Reminders Queue */}
        <GlassSurface variant="regular" borderRadius={24} contentStyle={styles.cardInner}>
          <View style={styles.cardHeaderRow}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Reminder Queue</Text>
            <Ionicons name="notifications-outline" size={18} color={theme.primary} />
          </View>

          {upcomingReminders.length === 0 ? (
            <Text style={[styles.mutedNote, { color: theme.textSecondary }]}>
              No active reminders queued. Enable Reminder Alert on any task to see it here.
            </Text>
          ) : (
            upcomingReminders.map((todo) => {
              const pColor = theme.priority[todo.priority];
              return (
                <Pressable
                  key={todo.id}
                  onPress={() => openEditTaskEditor(todo.id)}
                  style={[
                    styles.queueItem,
                    {
                      borderTopColor: theme.isDark
                        ? 'rgba(255,255,255,0.1)'
                        : 'rgba(12,18,34,0.08)',
                    },
                  ]}
                >
                  <View style={[styles.queueDot, { backgroundColor: pColor.main }]} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.queueTitle, { color: theme.text }]} numberOfLines={1}>
                      {todo.title}
                    </Text>
                    <Text style={[styles.queueMeta, { color: theme.textSecondary }]}>
                      {formatRelativeDateTime(todo.reminderAt)} · {formatTimeUntil(todo.reminderAt)}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => snoozeTodo(todo.id, settings.defaultSnoozeMinutes, 'ui')}
                    style={[styles.queueBtn, { backgroundColor: theme.surfaceAlt }]}
                    hitSlop={6}
                  >
                    <Ionicons name="alarm-outline" size={15} color={theme.textSecondary} />
                  </Pressable>
                  <Pressable
                    onPress={() => toggleTodoComplete(todo.id, 'ui')}
                    style={[styles.queueBtn, { backgroundColor: theme.successSoft }]}
                    hitSlop={6}
                  >
                    <Ionicons name="checkmark" size={15} color={theme.success} />
                  </Pressable>
                </Pressable>
              );
            })
          )}
        </GlassSurface>

        {/* Tag breakdown */}
        <GlassSurface variant="regular" borderRadius={24} contentStyle={styles.cardInner}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Categories Overview</Text>
          <View style={styles.tagGrid}>
            {tagCounts.map(({ tag, active, total }) => (
              <View
                key={tag.id}
                style={[
                  styles.tagStatChip,
                  { backgroundColor: `${tag.color}1C`, borderColor: `${tag.color}44` },
                ]}
              >
                <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                <Text style={[styles.tagStatName, { color: tag.color }]}>{tag.name}</Text>
                <Text style={[styles.tagStatNum, { color: theme.textSecondary }]}>
                  {active}/{total}
                </Text>
              </View>
            ))}
          </View>
        </GlassSurface>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 13,
  },
  header: {
    marginBottom: 2,
  },
  title: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 28,
    letterSpacing: 0.4,
  },
  subtitle: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13.5,
    marginTop: 2,
  },
  heroCard: {
    borderRadius: 26,
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.55)',
    borderLeftColor: 'rgba(255,255,255,0.35)',
    borderRightColor: 'rgba(255,255,255,0.2)',
    borderBottomColor: 'rgba(255,255,255,0.2)',
    elevation: 6,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
  },
  heroCardImg: {
    borderRadius: 26,
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 20, 56, 0.24)',
  },
  heroLabel: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11,
    letterSpacing: 0.4,
    color: 'rgba(255,255,255,0.85)',
  },
  heroValue: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 40,
    letterSpacing: 0.4,
    color: '#FFFFFF',
  },
  heroSub: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiInner: {
    paddingVertical: 14,
    alignItems: 'center',
    gap: 2,
  },
  kpiVal: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 22,
  },
  kpiLabel: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11.5,
  },
  cardInner: {
    padding: 16,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 16,
  },
  barsWrap: {
    gap: 11,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barLabelCol: {
    width: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barLabel: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  barCount: {
    width: 24,
    textAlign: 'right',
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  mutedNote: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13,
    lineHeight: 19,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  queueDot: {
    width: 8.5,
    height: 8.5,
    borderRadius: 4.25,
  },
  queueTitle: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 14,
  },
  queueMeta: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 12,
  },
  queueBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagStatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagDot: {
    width: 7.5,
    height: 7.5,
    borderRadius: 4,
  },
  tagStatName: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  tagStatNum: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12,
  },
});
