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
import { addDays, formatDayHeader, getDayKey, isSameDay } from '../utils/date';
import { getTodosForDate } from '../utils/taskHelpers';
import { TaskCard } from '../components/TaskCard';
import { GlassSurface } from '../components/GlassSurface';
import { FadeInItem } from '../components/Motion';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

const EMPTY_ILLUSTRATION = require('../../assets/empty-state.jpg');

export function ScheduleScreen() {
  const { theme, todos, openNewTaskEditor } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, isCompact, dockClearance, fs } = useResponsive();
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  const days = useMemo(() => {
    const start = addDays(new Date(), -2);
    return Array.from({ length: 16 }, (_, idx) => addDays(start, idx));
  }, []);

  const dayTodos = useMemo(
    () => getTodosForDate(todos, selectedDate),
    [todos, selectedDate],
  );

  const scheduledKeys = useMemo(() => {
    const map: Record<string, { count: number; hasUrgent: boolean; hasHigh: boolean }> = {};
    for (const t of todos) {
      if (t.completed) continue;
      const iso = t.reminderAt || t.dueAt;
      if (!iso) continue;
      const key = getDayKey(new Date(iso));
      if (!map[key]) map[key] = { count: 0, hasUrgent: false, hasHigh: false };
      map[key].count += 1;
      if (t.priority === 'urgent') map[key].hasUrgent = true;
      if (t.priority === 'high') map[key].hasHigh = true;
    }
    return map;
  }, [todos]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { paddingHorizontal: gutter }]}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text
            style={[styles.title, { color: theme.text, fontSize: fs(28, 22) }]}
            numberOfLines={1}
          >
            Schedule
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary, fontSize: fs(13.5, 12) }]}>
            {selectedDate.toLocaleDateString([], { month: 'long', year: 'numeric' })}
          </Text>
        </View>
        <Pressable onPress={() => setSelectedDate(new Date())}>
          <GlassSurface variant="strong" borderRadius={999} contentStyle={styles.todayBtnInner}>
            <Text style={[styles.todayBtnText, { color: theme.primary }]}>Today</Text>
          </GlassSurface>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.dayStrip, { paddingHorizontal: gutter }]}
        style={styles.stripScroll}
      >
        {days.map((day) => {
          const active = isSameDay(day, selectedDate);
          const isTodayDate = isSameDay(day, new Date());
          const info = scheduledKeys[getDayKey(day)];

          return (
            <Pressable key={getDayKey(day)} onPress={() => setSelectedDate(day)}>
              <GlassSurface
                variant={active ? 'tinted' : 'regular'}
                borderRadius={isCompact ? 16 : 20}
                accentBorderColor={
                  active ? 'rgba(255,255,255,0.62)' : isTodayDate ? `${theme.primary}88` : undefined
                }
                style={[styles.dayGlass, isCompact && { width: 50, height: 70 }]}
                contentStyle={styles.dayCardInner}
              >
                <Text
                  style={[
                    styles.dayWeekday,
                    { color: active ? 'rgba(255,255,255,0.85)' : theme.textMuted },
                  ]}
                >
                  {day.toLocaleDateString([], { weekday: 'short' })}
                </Text>
                <Text
                  style={[
                    styles.dayNumber,
                    { color: active ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {day.getDate()}
                </Text>
                <View style={styles.dotsRow}>
                  {info ? (
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: active
                            ? '#FFFFFF'
                            : info.hasUrgent
                              ? theme.priority.urgent.main
                              : info.hasHigh
                                ? theme.priority.high.main
                                : theme.primary,
                        },
                      ]}
                    />
                  ) : (
                    <View style={styles.dotPlaceholder} />
                  )}
                </View>
              </GlassSurface>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: gutter,
          paddingTop: 10,
          paddingBottom: Math.max(insets.bottom, 12) + dockClearance,
        }}
      >
        <View style={styles.selectedHeader}>
          <Text style={[styles.selectedTitle, { color: theme.text }]}>
            {formatDayHeader(selectedDate)}
          </Text>
          <Pressable onPress={() => openNewTaskEditor(selectedDate.toISOString())}>
            <GlassSurface variant="regular" borderRadius={999} contentStyle={styles.addDayInner}>
              <Ionicons name="add" size={16} color={theme.primary} />
              <Text style={[styles.addDayText, { color: theme.primary }]}>Add task</Text>
            </GlassSurface>
          </Pressable>
        </View>

        {dayTodos.length === 0 ? (
          <GlassSurface variant="regular" borderRadius={24} contentStyle={styles.emptyCardInner}>
            <View style={styles.emptyArtWrap}>
              <Image source={EMPTY_ILLUSTRATION} style={styles.emptyArt} resizeMode="cover" />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing scheduled</Text>
            <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
              Add a task or reminder for {formatDayHeader(selectedDate)}.
            </Text>
          </GlassSurface>
        ) : (
          dayTodos.map((todo, idx) => (
            <FadeInItem key={`${todo.id}-${selectedDate.toDateString()}`} index={idx}>
              <TaskCard todo={todo} />
            </FadeInItem>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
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
  todayBtnInner: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  todayBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  stripScroll: {
    maxHeight: 94,
  },
  dayStrip: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 10,
  },
  dayGlass: {
    width: 58,
    height: 78,
  },
  dayCardInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayWeekday: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 10.5,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  dayNumber: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 18,
  },
  dotsRow: {
    height: 6,
    justifyContent: 'center',
  },
  dot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 3,
  },
  dotPlaceholder: {
    width: 5.5,
    height: 5.5,
  },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  selectedTitle: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 18,
  },
  addDayInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  addDayText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  emptyCardInner: {
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyArtWrap: {
    width: 112,
    height: 112,
    borderRadius: 24,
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
    fontSize: 16.5,
  },
  emptyDesc: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13,
    textAlign: 'center',
  },
});
