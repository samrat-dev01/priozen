import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  PRIORITY_META,
  RECURRENCE_META,
  TodoItem,
} from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { formatRelativeDateTime, formatTimeUntil, isOverdue } from '../utils/date';
import { animateNextLayout } from '../utils/motion';
import { GlassSurface } from './GlassSurface';
import { AnimatedProgressBar } from './Motion';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

interface Props {
  todo: TodoItem;
}

export function TaskCard({ todo }: Props) {
  const {
    theme,
    tagsById,
    settings,
    toggleTodoComplete,
    toggleSubtask,
    togglePin,
    snoozeTodo,
    deleteTodo,
    openEditTaskEditor,
  } = useTodos();

  const [expanded, setExpanded] = useState(false);
  const { isCompact: isNarrowScreen } = useResponsive();

  const pColors = theme.priority[todo.priority];
  const pMeta = PRIORITY_META[todo.priority];
  const overdue = isOverdue(todo.dueAt || todo.reminderAt, todo.completed);
  const reminderActive = todo.reminderEnabled && Boolean(todo.reminderAt) && !todo.completed;
  const doneSubtasks = todo.subtasks.filter((s) => s.completed).length;
  const hasSubtasks = todo.subtasks.length > 0;
  const visibleTags = todo.tagIds.map((id) => tagsById[id]).filter(Boolean);

  const isCompact = settings.taskViewMode === 'compact';

  const handleToggleExpand = () => {
    animateNextLayout();
    setExpanded((v) => !v);
  };

  if (isCompact) {
    const compactDate = todo.reminderAt || todo.dueAt;
    return (
      <GlassSurface
        variant="regular"
        borderRadius={14}
        style={[
          styles.compactOuter,
          { opacity: todo.completed ? 0.58 : 1 },
        ]}
        accentBorderColor={overdue ? `${theme.danger}66` : undefined}
      >
        <View style={styles.rowLayout}>
          <View
            style={[
              styles.compactStripe,
              { backgroundColor: todo.completed ? theme.borderStrong : pColors.main },
            ]}
          />
          <Pressable
            onPress={() => openEditTaskEditor(todo.id)}
            style={({ pressed }) => [styles.compactInner, { opacity: pressed ? 0.84 : 1 }]}
          >
            <Pressable
              onPress={() => toggleTodoComplete(todo.id, 'ui')}
              hitSlop={10}
              style={[
                styles.compactCheckbox,
                {
                  borderColor: todo.completed ? theme.success : pColors.main,
                  backgroundColor: todo.completed ? theme.success : 'transparent',
                },
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: todo.completed }}
            >
              {todo.completed ? <Ionicons name="checkmark" size={12} color="#FFFFFF" /> : null}
            </Pressable>

            <Text
              style={[
                styles.compactTitle,
                {
                  color: todo.completed ? theme.textMuted : theme.text,
                  textDecorationLine: todo.completed ? 'line-through' : 'none',
                },
              ]}
              numberOfLines={1}
            >
              {todo.title}
            </Text>

            <View style={styles.compactRight}>
              {hasSubtasks ? (
                <Text style={[styles.compactMeta, { color: theme.textMuted }]}>
                  {doneSubtasks}/{todo.subtasks.length}
                </Text>
              ) : null}

              {compactDate ? (
                <View style={styles.compactDateWrap}>
                  <Ionicons
                    name={reminderActive ? 'notifications' : 'calendar-outline'}
                    size={11}
                    color={
                      overdue
                        ? theme.danger
                        : reminderActive
                          ? theme.primary
                          : theme.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.compactMeta,
                      {
                        color: overdue
                          ? theme.danger
                          : reminderActive
                            ? theme.primary
                            : theme.textMuted,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {formatRelativeDateTime(compactDate, false)}
                  </Text>
                </View>
              ) : null}

              {todo.pinned ? (
                <Ionicons name="pin" size={12} color={theme.primary} />
              ) : null}
            </View>
          </Pressable>
        </View>
      </GlassSurface>
    );
  }

  return (
    <GlassSurface
      variant="regular"
      borderRadius={22}
      style={[
        styles.cardOuter,
        { opacity: todo.completed ? 0.62 : 1 },
      ]}
      accentBorderColor={overdue ? `${theme.danger}66` : undefined}
    >
      <View style={styles.rowLayout}>
        <View
          style={[
            styles.priorityStripe,
            { backgroundColor: todo.completed ? theme.borderStrong : pColors.main },
          ]}
        />

        <Pressable
          onPress={() => openEditTaskEditor(todo.id)}
          style={({ pressed }) => [
            styles.inner,
            isNarrowScreen && { paddingHorizontal: 11, paddingTop: 11, paddingBottom: 8 },
            { opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <View style={styles.topRow}>
            {/* iOS circular checkbox */}
            <Pressable
              onPress={() => toggleTodoComplete(todo.id, 'ui')}
              hitSlop={10}
              style={[
                styles.checkbox,
                {
                  borderColor: todo.completed ? theme.success : pColors.main,
                  backgroundColor: todo.completed ? theme.success : 'transparent',
                },
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: todo.completed }}
            >
              {todo.completed ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
            </Pressable>

            <View style={styles.contentCol}>
              <View style={styles.titleRow}>
                <Text
                  style={[
                    styles.title,
                    {
                      color: todo.completed ? theme.textMuted : theme.text,
                      textDecorationLine: todo.completed ? 'line-through' : 'none',
                    },
                  ]}
                  numberOfLines={2}
                >
                  {todo.title}
                </Text>
                <Pressable onPress={() => togglePin(todo.id)} hitSlop={10}>
                  <Ionicons
                    name={todo.pinned ? 'pin' : 'pin-outline'}
                    size={16}
                    color={todo.pinned ? theme.primary : theme.textMuted}
                  />
                </Pressable>
              </View>

              {todo.notes.trim().length > 0 ? (
                <Text style={[styles.notes, { color: theme.textSecondary }]} numberOfLines={2}>
                  {todo.notes}
                </Text>
              ) : null}

              {/* Pills */}
              <View style={styles.metaRow}>
                <View style={[styles.pill, { backgroundColor: pColors.soft }]}>
                  <Ionicons
                    name={pMeta.icon as keyof typeof Ionicons.glyphMap}
                    size={12}
                    color={pColors.main}
                  />
                  <Text style={[styles.pillText, { color: pColors.text }]}>{pMeta.shortLabel}</Text>
                </View>

                {todo.reminderAt || todo.dueAt ? (
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: overdue
                          ? theme.dangerSoft
                          : reminderActive
                            ? theme.primarySoft
                            : theme.surfaceAlt,
                      },
                    ]}
                  >
                    <Ionicons
                      name={reminderActive ? 'notifications' : 'calendar-outline'}
                      size={11.5}
                      color={
                        overdue
                          ? theme.danger
                          : reminderActive
                            ? theme.primary
                            : theme.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.pillText,
                        {
                          color: overdue
                            ? theme.danger
                            : reminderActive
                              ? theme.primary
                              : theme.textSecondary,
                        },
                      ]}
                    >
                      {formatRelativeDateTime(todo.reminderAt || todo.dueAt)}
                      {reminderActive && !overdue ? ` · ${formatTimeUntil(todo.reminderAt)}` : ''}
                    </Text>
                  </View>
                ) : null}

                {todo.recurrence !== 'none' ? (
                  <View style={[styles.pill, { backgroundColor: theme.surfaceAlt }]}>
                    <Ionicons name="repeat" size={12} color={theme.textSecondary} />
                    <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                      {RECURRENCE_META[todo.recurrence].shortLabel}
                    </Text>
                  </View>
                ) : null}

                {visibleTags.map((tag) => (
                  <View
                    key={tag.id}
                    style={[styles.pill, { backgroundColor: `${tag.color}1C` }]}
                  >
                    <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                    <Text style={[styles.pillText, { color: tag.color }]}>{tag.name}</Text>
                  </View>
                ))}
              </View>

              {/* Subtasks */}
              {hasSubtasks ? (
                <View style={styles.subtaskSummaryWrap}>
                  <Pressable
                    onPress={handleToggleExpand}
                    style={styles.subtaskSummaryRow}
                    hitSlop={6}
                  >
                    <AnimatedProgressBar
                      percent={(doneSubtasks / todo.subtasks.length) * 100}
                      trackColor={theme.surfaceAlt}
                      fillColor={
                        doneSubtasks === todo.subtasks.length ? theme.success : theme.primary
                      }
                      height={4.5}
                    />
                    <Text style={[styles.subtaskCount, { color: theme.textMuted }]}>
                      {doneSubtasks}/{todo.subtasks.length} steps
                    </Text>
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={theme.textMuted}
                    />
                  </Pressable>

                  {expanded ? (
                    <View style={styles.subtaskList}>
                      {todo.subtasks.map((sub) => (
                        <Pressable
                          key={sub.id}
                          onPress={() => toggleSubtask(todo.id, sub.id)}
                          style={styles.subtaskItem}
                        >
                          <Ionicons
                            name={sub.completed ? 'checkmark-circle' : 'ellipse-outline'}
                            size={17}
                            color={sub.completed ? theme.success : theme.textMuted}
                          />
                          <Text
                            style={[
                              styles.subtaskTitle,
                              {
                                color: sub.completed ? theme.textMuted : theme.textSecondary,
                                textDecorationLine: sub.completed ? 'line-through' : 'none',
                              },
                            ]}
                          >
                            {sub.title}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* Actions footer */}
              {!todo.completed ? (
                <View
                  style={[
                    styles.quickActionsRow,
                    {
                      borderTopColor: theme.isDark
                        ? 'rgba(255,255,255,0.1)'
                        : 'rgba(12,18,34,0.08)',
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => snoozeTodo(todo.id, settings.defaultSnoozeMinutes, 'ui')}
                    style={({ pressed }) => [
                      styles.quietActionBtn,
                      { backgroundColor: pressed ? theme.surfaceAlt : 'transparent' },
                    ]}
                    hitSlop={6}
                  >
                    <Ionicons name="alarm-outline" size={14} color={theme.textSecondary} />
                    <Text style={[styles.quietActionText, { color: theme.textSecondary }]}>
                      Snooze{' '}
                      {settings.defaultSnoozeMinutes >= 60
                        ? `${settings.defaultSnoozeMinutes / 60}h`
                        : `${settings.defaultSnoozeMinutes}m`}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => openEditTaskEditor(todo.id)}
                    style={({ pressed }) => [
                      styles.quietActionBtn,
                      { backgroundColor: pressed ? theme.surfaceAlt : 'transparent' },
                    ]}
                    hitSlop={6}
                  >
                    <Ionicons name="create-outline" size={14} color={theme.textSecondary} />
                    <Text style={[styles.quietActionText, { color: theme.textSecondary }]}>
                      Details
                    </Text>
                  </Pressable>

                  <View style={{ flex: 1 }} />

                  <Pressable
                    onPress={() => deleteTodo(todo.id)}
                    style={({ pressed }) => [
                      styles.deleteIconBtn,
                      { backgroundColor: pressed ? theme.dangerSoft : 'transparent' },
                    ]}
                    hitSlop={8}
                    accessibilityLabel="Delete task"
                  >
                    <Ionicons name="trash-outline" size={15} color={theme.textMuted} />
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  compactOuter: {
    marginBottom: 6,
  },
  compactStripe: {
    width: 3,
  },
  compactInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 11,
    paddingVertical: 9.5,
  },
  compactCheckbox: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactTitle: {
    flex: 1,
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 13.5,
  },
  compactRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    maxWidth: '42%',
  },
  compactDateWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  compactMeta: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11,
  },
  cardOuter: {
    marginBottom: 11,
  },
  rowLayout: {
    flexDirection: 'row',
  },
  priorityStripe: {
    width: 3.5,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  contentCol: {
    flex: 1,
    gap: 7,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  title: {
    flex: 1,
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 15.5,
    lineHeight: 21,
  },
  notes: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.5,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  pillText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11.5,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subtaskSummaryWrap: {
    gap: 6,
    marginTop: 3,
  },
  subtaskSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 4.5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  subtaskCount: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11.5,
  },
  subtaskList: {
    gap: 7,
    paddingTop: 4,
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtaskTitle: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingTop: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  quietActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 999,
  },
  quietActionText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 11.5,
  },
  deleteIconBtn: {
    padding: 5.5,
    borderRadius: 999,
  },
});
