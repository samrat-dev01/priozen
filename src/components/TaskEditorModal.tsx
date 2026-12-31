import React, { useEffect, useState } from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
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
import { GlassToggle } from './GlassToggle';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  PRIORITY_META,
  Priority,
  RECURRENCE_META,
  Recurrence,
  Subtask,
  TAG_PALETTE,
} from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { createId } from '../utils/id';
import { getQuickReminderPresets } from '../utils/date';
import { DateTimeField } from './DateTimeField';
import { NotificationPreview } from './NotificationPreview';
import { GlassSurface } from './GlassSurface';
import { GlassInput } from './GlassInput';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

const APP_BG_LIGHT = require('../../assets/app-bg-light.jpg');
const APP_BG_DARK = require('../../assets/app-bg-dark.jpg');

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];
const RECURRENCES: Recurrence[] = ['none', 'daily', 'weekdays', 'weekly', 'monthly'];

export function TaskEditorModal() {
  const {
    theme,
    todos,
    tags,
    tagsById,
    settings,
    editorVisible,
    editingTodoId,
    editorDefaultDate,
    editorInitialTitle,
    editorInitialPriority,
    closeEditor,
    saveTodo,
    deleteTodo,
    addTag,
  } = useTodos();
  const insets = useSafeAreaInsets();
  const { gutter, isCompact } = useResponsive();

  const existingTodo = editingTodoId ? todos.find((t) => t.id === editingTodoId) ?? null : null;

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [dueAt, setDueAt] = useState<string | null>(null);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderAt, setReminderAt] = useState<string | null>(null);
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [pinned, setPinned] = useState(false);
  const [titleError, setTitleError] = useState(false);

  const [creatingTag, setCreatingTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_PALETTE[0]);

  useEffect(() => {
    if (!editorVisible) return;
    setTitleError(false);
    setCreatingTag(false);
    setNewTagName('');
    setSubtaskDraft('');

    if (existingTodo) {
      setTitle(existingTodo.title);
      setNotes(existingTodo.notes);
      setPriority(existingTodo.priority);
      setTagIds(existingTodo.tagIds);
      setSubtasks(existingTodo.subtasks);
      setDueAt(existingTodo.dueAt);
      setReminderEnabled(existingTodo.reminderEnabled);
      setReminderAt(existingTodo.reminderAt);
      setRecurrence(existingTodo.recurrence);
      setPinned(existingTodo.pinned);
    } else {
      const defaultDate = editorDefaultDate ? new Date(editorDefaultDate) : null;
      if (defaultDate) {
        defaultDate.setHours(settings.defaultReminderHour, settings.defaultReminderMinute, 0, 0);
      }
      setTitle(editorInitialTitle);
      setNotes('');
      setPriority(editorInitialPriority);
      setTagIds([]);
      setSubtasks([]);
      setDueAt(defaultDate ? defaultDate.toISOString() : null);
      setReminderEnabled(Boolean(editorInitialTitle));
      setReminderAt(
        defaultDate
          ? defaultDate.toISOString()
          : editorInitialTitle
            ? new Date(Date.now() + 60 * 60 * 1000).toISOString()
            : null,
      );
      setRecurrence('none');
      setPinned(false);
    }
  }, [editorVisible, existingTodo, editorDefaultDate, editorInitialTitle, editorInitialPriority, settings.defaultReminderHour, settings.defaultReminderMinute]);

  const presets = getQuickReminderPresets();

  const toggleTag = (tagId: string) => {
    setTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId],
    );
  };

  const handleAddSubtask = () => {
    const trimmed = subtaskDraft.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [...prev, { id: createId('sub'), title: trimmed, completed: false }]);
    setSubtaskDraft('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)),
    );
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleCreateInlineTag = () => {
    const created = addTag(newTagName, newTagColor);
    if (created) {
      setTagIds((prev) => [...prev, created.id]);
      setNewTagName('');
      setCreatingTag(false);
    }
  };

  const handleToggleReminder = (enabled: boolean) => {
    setReminderEnabled(enabled);
    if (enabled && !reminderAt) {
      const next = new Date();
      next.setHours(next.getHours() + 1, 0, 0, 0);
      setReminderAt(dueAt && new Date(dueAt).getTime() > Date.now() ? dueAt : next.toISOString());
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setTitleError(true);
      return;
    }

    await saveTodo(
      {
        title,
        notes,
        priority,
        tagIds,
        subtasks,
        dueAt: dueAt ?? (reminderEnabled ? reminderAt : null),
        reminderAt: reminderEnabled ? reminderAt : null,
        reminderEnabled,
        recurrence,
        pinned,
      },
      existingTodo?.id ?? null,
    );
  };

  const cleanInputWeb: TextStyle | undefined =
    Platform.OS === 'web'
      ? ({
          outlineStyle: 'none',
          outlineWidth: 0,
          boxShadow: 'none',
        } as unknown as TextStyle)
      : undefined;

  const glassWebBlur: ViewStyle | undefined =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(26px) saturate(210%)',
          WebkitBackdropFilter: 'blur(26px) saturate(210%)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <Modal visible={editorVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeEditor}>
      <ImageBackground
        source={theme.isDark ? APP_BG_DARK : APP_BG_LIGHT}
        resizeMode="cover"
        style={styles.container}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: theme.isDark
              ? 'rgba(4, 8, 18, 0.44)'
              : 'rgba(186, 208, 240, 0.28)',
          }}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
        {/* Top blurred glass bar */}
        <View
          style={[
            styles.header,
            glassWebBlur,
            {
              backgroundColor: theme.glassFillStrong,
              borderBottomColor: theme.glassBorder,
              paddingTop: Platform.OS === 'android' ? Math.max(insets.top, 14) : 14,
            },
          ]}
        >
          <Pressable onPress={closeEditor} hitSlop={8}>
            <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Cancel</Text>
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
            {existingTodo ? 'Edit Task' : 'New Task'}
          </Text>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => setPinned((v) => !v)}
              hitSlop={8}
              style={styles.pinBtn}
            >
              <Ionicons
                name={pinned ? 'pin' : 'pin-outline'}
                size={20}
                color={pinned ? theme.primary : theme.textMuted}
              />
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: theme.primaryGlass,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.52)',
                },
              ]}
            >
              <Text style={[styles.saveText, { color: '#FFFFFF' }]}>Save</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: gutter, paddingBottom: insets.bottom + 36 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Title & Notes glass card */}
          <GlassSurface variant="regular" borderRadius={22} contentStyle={styles.card}>
            <GlassInput
              variant="ghost"
              borderRadius={14}
              value={title}
              onChangeText={(txt) => {
                setTitle(txt);
                if (titleError && txt.trim()) setTitleError(false);
              }}
              placeholder="What needs to be done?"
              style={[styles.titleInput, { color: theme.text }]}
              autoFocus={!existingTodo}
            />
            {titleError ? (
              <Text style={[styles.errorText, { color: theme.danger }]}>
                Please enter a task title.
              </Text>
            ) : null}

            <View style={[styles.cardDivider, { backgroundColor: theme.border }]} />

            <GlassInput
              variant="ghost"
              borderRadius={14}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add notes, links, or details (shown in reminder notification)..."
              style={[styles.notesInput, { color: theme.textSecondary }]}
              multiline
              textAlignVertical="top"
              containerStyle={{ alignItems: 'flex-start', paddingVertical: 8 }}
            />
          </GlassSurface>

          {/* Priority selector */}
          <GlassSurface variant="regular" borderRadius={22} contentStyle={styles.card}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Priority</Text>
            <View style={[styles.priorityGrid, isCompact && { flexWrap: 'wrap' }]}>
              {PRIORITIES.map((p) => {
                const active = priority === p;
                const pColor = theme.priority[p];
                return (
                  <Pressable
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.priorityBtn,
                      isCompact && { minWidth: '46%', flexBasis: '46%' },
                      {
                        backgroundColor: active ? pColor.soft : theme.surfaceAlt,
                        borderColor: active ? pColor.main : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={PRIORITY_META[p].icon as keyof typeof Ionicons.glyphMap}
                      size={16}
                      color={pColor.main}
                    />
                    <Text
                      style={[
                        styles.priorityText,
                        { color: active ? pColor.text : theme.textSecondary },
                      ]}
                    >
                      {PRIORITY_META[p].label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassSurface>

          {/* Reminder section */}
          <GlassSurface variant="regular" borderRadius={22} contentStyle={styles.card}>
            <View style={styles.reminderHeader}>
              <View style={styles.reminderTitleWrap}>
                <View style={[styles.iconCircle, { backgroundColor: theme.primarySoft }]}>
                  <Ionicons name="notifications" size={16} color={theme.primary} />
                </View>
                <View>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>Reminder Alert</Text>
                  <Text style={[styles.cardSubtitle, { color: theme.textMuted }]}>
                    Rich view with Done & Snooze buttons
                  </Text>
                </View>
              </View>
              <GlassToggle
                value={reminderEnabled}
                onValueChange={handleToggleReminder}
                accessibilityLabel="Enable reminder alert"
              />
            </View>

            {reminderEnabled ? (
              <View style={styles.reminderBody}>
                {/* Quick presets */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.presetRow}
                >
                  {presets.map((preset) => (
                    <Pressable
                      key={preset.label}
                      onPress={() => setReminderAt(preset.getDate().toISOString())}
                      style={[
                        styles.presetChip,
                        { backgroundColor: theme.primarySoft, borderColor: `${theme.primary}44` },
                      ]}
                    >
                      <Text style={[styles.presetText, { color: theme.primary }]}>
                        {preset.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>

                <DateTimeField
                  theme={theme}
                  label="Remind me at"
                  value={reminderAt}
                  onChange={setReminderAt}
                  includeTime
                />

                {/* Recurrence */}
                <View style={styles.subSection}>
                  <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Repeat</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.presetRow}
                  >
                    {RECURRENCES.map((rec) => {
                      const active = recurrence === rec;
                      return (
                        <Pressable
                          key={rec}
                          onPress={() => setRecurrence(rec)}
                          style={[
                            styles.recChip,
                            {
                              backgroundColor: active ? theme.primaryGlass : theme.surfaceAlt,
                              borderColor: active ? 'rgba(255,255,255,0.48)' : theme.glassBorder,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.recText,
                              { color: active ? theme.primaryText : theme.textSecondary },
                            ]}
                          >
                            {rec === 'none' ? 'Once' : RECURRENCE_META[rec].shortLabel}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Live notification preview */}
                <View style={styles.subSection}>
                  <View style={styles.previewLabelRow}>
                    <Ionicons name="phone-portrait-outline" size={14} color={theme.textMuted} />
                    <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                      Notification Panel Preview
                    </Text>
                  </View>
                  <NotificationPreview
                    theme={theme}
                    title={title}
                    notes={notes}
                    priority={priority}
                    tagIds={tagIds}
                    subtasks={subtasks}
                    reminderAt={reminderAt}
                    dueAt={dueAt}
                    recurrence={recurrence}
                    tagsById={tagsById}
                  />
                </View>
              </View>
            ) : null}

            <View style={[styles.cardDivider, { backgroundColor: theme.border }]} />

            <DateTimeField
              theme={theme}
              label="Due Date (optional)"
              value={dueAt}
              onChange={setDueAt}
              includeTime
            />
          </GlassSurface>

          {/* Tags */}
          <GlassSurface variant="regular" borderRadius={22} contentStyle={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Tags</Text>
              <Pressable onPress={() => setCreatingTag((v) => !v)} hitSlop={8}>
                <Text style={[styles.addLink, { color: theme.primary }]}>
                  {creatingTag ? 'Cancel' : '+ New tag'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.tagsWrap}>
              {tags.map((tag) => {
                const active = tagIds.includes(tag.id);
                return (
                  <Pressable
                    key={tag.id}
                    onPress={() => toggleTag(tag.id)}
                    style={[
                      styles.tagChip,
                      {
                        backgroundColor: active ? `${tag.color}22` : theme.surfaceAlt,
                        borderColor: active ? tag.color : theme.border,
                      },
                    ]}
                  >
                    <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                    <Text
                      style={[
                        styles.tagText,
                        { color: active ? tag.color : theme.textSecondary },
                      ]}
                    >
                      {tag.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {creatingTag ? (
              <View
                style={[
                  styles.newTagBox,
                  {
                    backgroundColor: theme.surfaceAlt,
                    borderColor: theme.glassBorder,
                  },
                ]}
              >
                <GlassInput
                  value={newTagName}
                  onChangeText={setNewTagName}
                  placeholder="Tag name (e.g. Study)"
                  borderRadius={12}
                  onSubmitEditing={handleCreateInlineTag}
                />
                <View style={styles.colorRow}>
                  {TAG_PALETTE.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => setNewTagColor(c)}
                      style={[
                        styles.colorSwatch,
                        {
                          backgroundColor: c,
                          borderWidth: newTagColor === c ? 3 : 0,
                          borderColor: theme.text,
                        },
                      ]}
                    />
                  ))}
                </View>
                <Pressable
                  onPress={handleCreateInlineTag}
                  style={[
                    styles.createTagBtn,
                    {
                      backgroundColor: theme.primaryGlass,
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.48)',
                    },
                  ]}
                >
                  <Text style={[styles.createTagBtnText, { color: theme.primaryText }]}>
                    Add Tag
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </GlassSurface>

          {/* Subtasks */}
          <GlassSurface variant="regular" borderRadius={22} contentStyle={styles.card}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              Checklist / Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
            </Text>

            {subtasks.map((sub) => (
              <View key={sub.id} style={styles.subtaskRow}>
                <Pressable onPress={() => handleToggleSubtask(sub.id)} hitSlop={6}>
                  <Ionicons
                    name={sub.completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={sub.completed ? theme.success : theme.textMuted}
                  />
                </Pressable>
                <Text
                  style={[
                    styles.subtaskText,
                    {
                      color: sub.completed ? theme.textMuted : theme.text,
                      textDecorationLine: sub.completed ? 'line-through' : 'none',
                    },
                  ]}
                >
                  {sub.title}
                </Text>
                <Pressable onPress={() => handleRemoveSubtask(sub.id)} hitSlop={8}>
                  <Ionicons name="close-circle-outline" size={18} color={theme.textMuted} />
                </Pressable>
              </View>
            ))}

            <View style={styles.addSubtaskRow}>
              <GlassInput
                value={subtaskDraft}
                onChangeText={setSubtaskDraft}
                onSubmitEditing={handleAddSubtask}
                placeholder="Add a step..."
                borderRadius={999}
                containerStyle={{ flex: 1 }}
                returnKeyType="done"
              />
              <Pressable
                onPress={handleAddSubtask}
                style={[
                  styles.addSubtaskBtn,
                  {
                    backgroundColor: theme.primaryGlass,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.48)',
                  },
                ]}
              >
                <Ionicons name="add" size={20} color={theme.primaryText} />
              </Pressable>
            </View>
          </GlassSurface>

          {existingTodo ? (
            <Pressable
              onPress={() => deleteTodo(existingTodo.id)}
              style={[
                styles.deleteBtn,
                glassWebBlur,
                {
                  backgroundColor: theme.dangerSoft,
                  borderWidth: 1,
                  borderColor: `${theme.danger}55`,
                },
              ]}
            >
              <Ionicons name="trash-outline" size={18} color={theme.danger} />
              <Text style={[styles.deleteText, { color: theme.danger }]}>Delete Task</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
      </ImageBackground>
    </Modal>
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
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  cancelText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 15,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 16.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pinBtn: {
    padding: 4,
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
  },
  saveText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
    maxWidth: 620,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    padding: 14,
    gap: 12,
  },
  titleInput: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 18,
    paddingVertical: 4,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  errorText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  notesInput: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 14.5,
    minHeight: 72,
    lineHeight: 20,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11.5,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addLink: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13,
  },
  priorityGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  priorityText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 12,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  reminderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 15,
  },
  cardSubtitle: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 12,
  },
  reminderBody: {
    gap: 14,
  },
  presetRow: {
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  subSection: {
    gap: 8,
  },
  recChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  recText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  previewLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagDot: {
    width: 7.5,
    height: 7.5,
    borderRadius: 4,
  },
  tagText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12.5,
  },
  newTagBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  newTagInput: {
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  createTagBtn: {
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  createTagBtnText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 13.5,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  subtaskText: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 14,
  },
  addSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtaskInput: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 14,
  },
  addSubtaskBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  deleteText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 14.5,
  },
});
