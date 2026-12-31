import React from 'react';
import { Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Priority, Recurrence, Subtask, Tag } from '../types/todo';
import { AppTheme } from '../theme/colors';
import { buildRichNotificationContent } from '../services/notifications';
import { FONT_FAMILY } from '../theme/typography';

interface Props {
  theme: AppTheme;
  title: string;
  notes: string;
  priority: Priority;
  tagIds: string[];
  subtasks: Subtask[];
  reminderAt: string | null;
  dueAt: string | null;
  recurrence: Recurrence;
  tagsById: Record<string, Tag>;
}

export function NotificationPreview({
  theme,
  title,
  notes,
  priority,
  tagIds,
  subtasks,
  reminderAt,
  dueAt,
  recurrence,
  tagsById,
}: Props) {
  const preview = buildRichNotificationContent(
    {
      id: 'preview',
      title: title || 'Your task title',
      notes,
      priority,
      tagIds,
      subtasks,
      reminderAt,
      dueAt,
      recurrence,
      snoozeCount: 0,
    },
    tagsById,
  );

  const webBlur: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(24px) saturate(200%)',
          WebkitBackdropFilter: 'blur(24px) saturate(200%)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View
      style={[
        styles.container,
        webBlur,
        {
          backgroundColor: theme.notificationBg,
          borderColor: theme.notificationBorder,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.appBadge, { backgroundColor: preview.accentColor }]}>
          <Ionicons name="checkmark-done" size={11} color="#FFFFFF" />
        </View>
        <Text style={[styles.appName, { color: theme.textSecondary }]}>Priozen</Text>
        <Text style={[styles.dot, { color: theme.textMuted }]}>•</Text>
        <Text style={[styles.metaTime, { color: theme.textMuted }]} numberOfLines={1}>
          {preview.subtitle}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
        {preview.title}
      </Text>
      <Text style={[styles.body, { color: theme.textSecondary }]} numberOfLines={4}>
        {preview.body}
      </Text>

      <View style={[styles.actionsRow, { borderTopColor: theme.border }]}>
        {preview.actions.map((action, idx) => (
          <View
            key={action.id}
            style={[
              styles.actionChip,
              idx === 0 && { backgroundColor: `${preview.accentColor}1C` },
            ]}
          >
            <Text
              style={[
                styles.actionLabel,
                { color: idx === 0 ? preview.accentColor : theme.textSecondary },
              ]}
            >
              {action.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appBadge: {
    width: 18,
    height: 18,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  dot: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 11,
  },
  metaTime: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 11,
    flex: 1,
  },
  title: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 14,
    lineHeight: 19,
  },
  body: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 12.5,
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  actionLabel: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12,
  },
});
