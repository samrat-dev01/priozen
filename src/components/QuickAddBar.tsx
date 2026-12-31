import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, TextStyle, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Priority } from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { GlassSurface } from './GlassSurface';
import { useResponsive } from '../utils/responsive';
import { FONT_FAMILY } from '../theme/typography';

const PRIORITY_CYCLE: Priority[] = ['low', 'medium', 'high', 'urgent'];

export function QuickAddBar() {
  const { theme, quickAddTodo, openNewTaskEditor } = useTodos();
  const { gutter, isCompact } = useResponsive();
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [focused, setFocused] = useState(false);

  const pColor = theme.priority[priority];

  const handleSubmit = async () => {
    if (!text.trim()) return;
    await quickAddTodo(text, priority);
    setText('');
  };

  const cyclePriority = () => {
    const idx = PRIORITY_CYCLE.indexOf(priority);
    setPriority(PRIORITY_CYCLE[(idx + 1) % PRIORITY_CYCLE.length]);
  };

  return (
    <View style={[styles.outer, { paddingHorizontal: gutter }]}>
      <GlassSurface
        variant={focused ? 'strong' : 'regular'}
        borderRadius={26}
        accentBorderColor={focused ? `${theme.primary}AA` : undefined}
        style={
          Platform.OS === 'web'
            ? ({
                transition: 'box-shadow 180ms ease, border-color 180ms ease',
                ...(focused
                  ? {
                      boxShadow: theme.isDark
                        ? '0 0 0 3px rgba(59, 156, 255, 0.28), 0 10px 24px rgba(0,0,0,0.4)'
                        : '0 0 0 3px rgba(0, 122, 255, 0.18), 0 8px 20px rgba(20,52,108,0.14)',
                    }
                  : {}),
              } as unknown as import('react-native').ViewStyle)
            : undefined
        }
        contentStyle={styles.container}
      >
        <Pressable
          onPress={cyclePriority}
          hitSlop={8}
          style={[styles.priorityDotBtn, { backgroundColor: pColor.soft }]}
          accessibilityLabel={`Quick priority: ${priority}. Tap to cycle.`}
        >
          <View style={[styles.priorityDot, { backgroundColor: pColor.main }]} />
        </Pressable>

        <TextInput
          value={text}
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={handleSubmit}
          placeholder={isCompact ? 'Quick add a task...' : 'New reminder or task...'}
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { color: theme.text },
            Platform.OS === 'web'
              ? ({ outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' } as unknown as TextStyle)
              : undefined,
          ]}
          returnKeyType="done"
        />

        {text.trim().length > 0 ? (
          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                const draft = text.trim();
                setText('');
                openNewTaskEditor(null, draft, priority);
              }}
              hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt }]}
              accessibilityLabel="Add reminder and details"
            >
              <Ionicons name="notifications-outline" size={17} color={theme.textSecondary} />
            </Pressable>

            <Pressable
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.addBtn,
                {
                  backgroundColor: theme.primaryGlass,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.48)',
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityLabel="Add task"
            >
              <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => openNewTaskEditor(null, '', priority)}
            hitSlop={8}
            style={styles.expandHint}
            accessibilityLabel="Open full task editor"
          >
            <Ionicons name="options-outline" size={18} color={theme.textMuted} />
          </Pressable>
        )}
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 9,
    paddingRight: 8,
    height: 52,
  },
  priorityDotBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.regular,
    letterSpacing: 0.4,
    fontSize: 15,
    paddingVertical: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandHint: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
