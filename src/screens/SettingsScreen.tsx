import React, { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
} from 'react-native';
import { GlassToggle } from '../components/GlassToggle';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAG_PALETTE, ThemeMode } from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { sendTestRichNotification } from '../services/notifications';
import { addMinutes } from '../utils/date';
import { GlassSurface } from '../components/GlassSurface';
import { GlassInput } from '../components/GlassInput';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

const LOGO_IMAGE = require('../../assets/priozen-logo.jpg');

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
];

const SNOOZE_OPTIONS = [5, 10, 15, 30, 60];

export function SettingsScreen() {
  const {
    theme,
    todos,
    tags,
    tagsById,
    settings,
    permissionStatus,
    updateSettings,
    enableNotifications,
    addTag,
    deleteTag,
    clearCompleted,
    loadDemoData,
    clearAllTasks,
    showToast,
    triggerSplash,
  } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, cardPad, isCompact, dockClearance, fs } = useResponsive();

  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_PALETTE[0]);

  const handleSendTestNotification = async () => {
    const sample =
      todos.find((t) => !t.completed) ?? {
        id: 'test_sample',
        title: 'Submit Priozen demo review',
        notes: 'Check priority badge, checklist progress, and tap Done or Snooze directly from the notification shade.',
        completed: false,
        completedAt: null,
        pinned: true,
        priority: 'urgent' as const,
        tagIds: tags.slice(0, 1).map((t) => t.id),
        subtasks: [
          { id: 'ts1', title: 'Review task cards', completed: true },
          { id: 'ts2', title: 'Test notification actions', completed: false },
        ],
        dueAt: addMinutes(new Date(), 30).toISOString(),
        reminderAt: addMinutes(new Date(), 30).toISOString(),
        reminderEnabled: true,
        recurrence: 'none' as const,
        notificationId: null,
        snoozeCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

    const result = await sendTestRichNotification(sample, tagsById, 2);
    showToast(result.message);
  };

  const handleExport = async () => {
    try {
      const payload = JSON.stringify({ app: 'Priozen', exportedAt: new Date().toISOString(), tags, todos }, null, 2);
      await Share.share({
        title: 'Priozen Backup',
        message: payload,
      });
    } catch {
      showToast('Could not open share dialog');
    }
  };

  const handleAddTag = () => {
    if (!newTagName.trim()) return;
    addTag(newTagName, newTagColor);
    setNewTagName('');
  };

  const confirmClearAll = () => {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined' &&
        window.confirm('Clear all tasks?\nThis removes every task from your device.');
      if (ok) clearAllTasks();
      return;
    }
    Alert.alert(
      'Clear all tasks?',
      'This removes every task from your device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear all', style: 'destructive', onPress: () => clearAllTasks() },
      ],
    );
  };

  const confirmLoadDemo = () => {
    if (!__DEV__) return;
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined' &&
        window.confirm('Load demo data?\nThis replaces your current tasks with sample demo items.');
      if (ok) loadDemoData();
      return;
    }
    Alert.alert(
      'Load demo data?',
      'This replaces your current tasks with sample demo items for testing.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Load demo', onPress: () => loadDemoData() },
      ],
    );
  };

  const permColor =
    permissionStatus === 'granted'
      ? theme.success
      : permissionStatus === 'denied'
        ? theme.danger
        : theme.warning;

  const rowDivider = theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(12,18,34,0.08)';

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
        <View style={styles.headerRow}>
          <View style={styles.logoWrap}>
            <Image source={LOGO_IMAGE} style={styles.settingsLogo} resizeMode="cover" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text, fontSize: fs(28, 22) }]}>Settings</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary, fontSize: fs(13.5, 12) }]}>
              Liquid Glass · Reminders · Tags
            </Text>
          </View>
        </View>

        {/* Notifications */}
        <GlassSurface
          variant="regular"
          borderRadius={24}
          contentStyle={[styles.cardInner, { padding: cardPad }]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Reminders & Alerts</Text>
              <Text style={[styles.smallDesc, { color: theme.textSecondary }]}>
                Permission:{' '}
                <Text style={{ color: permColor, fontFamily: FONT_FAMILY.bold }}>
                  {permissionStatus.toUpperCase()}
                </Text>
              </Text>
            </View>
            {permissionStatus !== 'granted' && permissionStatus !== 'unsupported' ? (
              <Pressable
                onPress={enableNotifications}
                style={[
                  styles.smallPrimaryBtn,
                  {
                    backgroundColor: theme.primaryGlass,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.45)',
                  },
                ]}
              >
                <Text style={styles.smallPrimaryBtnText}>Enable</Text>
              </Pressable>
            ) : null}
          </View>

          <Pressable
            onPress={handleSendTestNotification}
            style={[styles.testBtn, { backgroundColor: theme.primarySoft, borderColor: `${theme.primary}44` }]}
          >
            <Ionicons name="notifications-outline" size={18} color={theme.primary} />
            <Text style={[styles.testBtnText, { color: theme.primary }]}>
              Send Test Rich Notification (2s)
            </Text>
          </Pressable>

          <View style={[styles.infoBox, { backgroundColor: theme.surfaceAlt }]}>
            <Ionicons name="information-circle-outline" size={16} color={theme.textSecondary} />
            <Text style={[styles.infoText, { color: theme.textSecondary }]}>
              Uses priority notification channels with quick action buttons (Done, Snooze 15m, Snooze 1h, View Task). Use a development build for full Android background action behavior.
            </Text>
          </View>

          <View style={styles.toggleRow}>
            <Text style={[styles.rowLabel, { color: theme.text }]}>Notification sound</Text>
            <GlassToggle
              value={settings.soundEnabled}
              onValueChange={(v) => updateSettings({ soundEnabled: v })}
              accessibilityLabel="Notification sound"
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={[styles.rowLabel, { color: theme.text }]}>Haptic feedback</Text>
            <GlassToggle
              value={settings.hapticsEnabled}
              onValueChange={(v) => updateSettings({ hapticsEnabled: v })}
              accessibilityLabel="Haptic feedback"
            />
          </View>

          <View style={styles.subGroup}>
            <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
              Default Quick Snooze
            </Text>
            <View style={styles.chipRow}>
              {SNOOZE_OPTIONS.map((mins) => {
                const active = settings.defaultSnoozeMinutes === mins;
                return (
                  <Pressable
                    key={mins}
                    onPress={() => updateSettings({ defaultSnoozeMinutes: mins })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primaryGlass : theme.surfaceAlt,
                        borderColor: active ? 'rgba(255,255,255,0.45)' : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? '#FFFFFF' : theme.textSecondary },
                      ]}
                    >
                      {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </GlassSurface>

        {/* Appearance */}
        <GlassSurface variant="regular" borderRadius={24} contentStyle={styles.cardInner}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Appearance</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = settings.theme === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => updateSettings({ theme: opt.id })}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active ? theme.primarySoft : theme.surfaceAlt,
                      borderColor: active ? theme.primary : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name={opt.icon}
                    size={18}
                    color={active ? theme.primary : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeText,
                      { color: active ? theme.primary : theme.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.subGroup}>
            <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
              Task List View
            </Text>
            <View style={styles.themeRow}>
              {([
                { id: 'detailed', label: 'Detailed', icon: 'albums-outline' },
                { id: 'compact', label: 'Compact', icon: 'reorder-three-outline' },
              ] as const).map((opt) => {
                const active = settings.taskViewMode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => updateSettings({ taskViewMode: opt.id })}
                    style={[
                      styles.themeBtn,
                      {
                        backgroundColor: active ? theme.primarySoft : theme.surfaceAlt,
                        borderColor: active ? theme.primary : 'transparent',
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={active ? theme.primary : theme.textSecondary}
                    />
                    <Text
                      style={[
                        styles.themeText,
                        { color: active ? theme.primary : theme.textSecondary },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </GlassSurface>

        {/* Manage Tags */}
        <GlassSurface variant="regular" borderRadius={24} contentStyle={styles.cardInner}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Manage Tags</Text>
          <View style={styles.tagWrap}>
            {tags.map((tag) => (
              <View
                key={tag.id}
                style={[styles.tagItem, { backgroundColor: `${tag.color}1C`, borderColor: `${tag.color}4A` }]}
              >
                <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                <Text style={[styles.tagName, { color: tag.color }]}>{tag.name}</Text>
                <Pressable onPress={() => deleteTag(tag.id)} hitSlop={8}>
                  <Ionicons name="close" size={14} color={tag.color} />
                </Pressable>
              </View>
            ))}
          </View>

          <View style={styles.newTagRow}>
            <GlassInput
              value={newTagName}
              onChangeText={setNewTagName}
              placeholder="New tag name"
              borderRadius={999}
              containerStyle={{ flex: 1 }}
              onSubmitEditing={handleAddTag}
            />
            <Pressable
              onPress={handleAddTag}
              style={[
                styles.addTagBtn,
                {
                  backgroundColor: theme.primaryGlass,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.45)',
                },
              ]}
            >
              <Text style={styles.addTagBtnText}>Add</Text>
            </Pressable>
          </View>

          <View style={styles.colorRow}>
            {TAG_PALETTE.map((c) => (
              <Pressable
                key={c}
                onPress={() => setNewTagColor(c)}
                style={[
                  styles.colorDot,
                  {
                    backgroundColor: c,
                    borderWidth: newTagColor === c ? 3 : 0,
                    borderColor: theme.text,
                  },
                ]}
              />
            ))}
          </View>
        </GlassSurface>

        {/* Data & Actions */}
        <GlassSurface variant="regular" borderRadius={24} contentStyle={styles.cardInner}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Data & Actions</Text>

          <Pressable onPress={handleExport} style={[styles.actionRow, { borderBottomColor: rowDivider }]}>
            <Ionicons name="share-outline" size={19} color={theme.primary} />
            <Text style={[styles.actionRowText, { color: theme.text }]}>Export tasks as JSON</Text>
            <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
          </Pressable>

          <Pressable onPress={clearCompleted} style={[styles.actionRow, { borderBottomColor: rowDivider }]}>
            <Ionicons name="checkmark-done-outline" size={19} color={theme.warning} />
            <Text style={[styles.actionRowText, { color: theme.text }]}>Clear completed tasks</Text>
            <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
          </Pressable>

          <Pressable
            onPress={triggerSplash}
            style={[styles.actionRow, !__DEV__ && { borderBottomWidth: 0 }, { borderBottomColor: rowDivider }]}
          >
            <Ionicons name="play-circle-outline" size={19} color={theme.primary} />
            <Text style={[styles.actionRowText, { color: theme.text }]}>Preview splash screen</Text>
            <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
          </Pressable>

          {__DEV__ ? (
            <>
              <Pressable
                onPress={confirmLoadDemo}
                style={[styles.actionRow, { borderBottomColor: rowDivider }]}
              >
                <Ionicons name="flask-outline" size={19} color={theme.primary} />
                <Text style={[styles.actionRowText, { color: theme.text }]}>Load demo data</Text>
                <View style={[styles.devBadge, { backgroundColor: theme.primarySoft }]}>
                  <Text style={[styles.devBadgeText, { color: theme.primary }]}>DEV</Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
              </Pressable>

              <Pressable onPress={confirmClearAll} style={[styles.actionRow, { borderBottomWidth: 0 }]}>
                <Ionicons name="trash-outline" size={19} color={theme.danger} />
                <Text style={[styles.actionRowText, { color: theme.danger }]}>Clear all tasks</Text>
                <View style={[styles.devBadge, { backgroundColor: theme.dangerSoft }]}>
                  <Text style={[styles.devBadgeText, { color: theme.danger }]}>DEV</Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={theme.danger} />
              </Pressable>
            </>
          ) : null}
        </GlassSurface>

        <Text style={[styles.footerVersion, { color: theme.textMuted }]}>
          Priozen v1.0.0 · Liquid Glass Edition
        </Text>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 2,
  },
  logoWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  settingsLogo: {
    width: 44,
    height: 44,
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
    marginTop: 1,
  },
  cardInner: {
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  smallDesc: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  smallPrimaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  smallPrimaryBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13,
    color: '#FFFFFF',
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  testBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13.5,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 11,
    borderRadius: 14,
  },
  infoText: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 12,
    lineHeight: 17,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 14.5,
  },
  subGroup: {
    gap: 8,
    marginTop: 2,
  },
  subLabel: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11.5,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: 48,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  chipText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 9,
  },
  themeBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  themeText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagDot: {
    width: 7.5,
    height: 7.5,
    borderRadius: 4,
  },
  tagName: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  newTagRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tagInput: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 14,
  },
  addTagBtn: {
    paddingHorizontal: 18,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTagBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 14,
    color: '#FFFFFF',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actionRowText: {
    flex: 1,
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 14,
  },
  devBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  devBadgeText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 10,
  },
  footerVersion: {
    textAlign: 'center',
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 12,
    marginTop: 4,
  },
});
