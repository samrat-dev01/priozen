import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/colors';
import { formatShortDate, formatTime } from '../utils/date';
import { FONT_FAMILY } from '../theme/typography';

interface Props {
  theme: AppTheme;
  value: string | null;
  onChange: (iso: string | null) => void;
  includeTime?: boolean;
  label: string;
}

export function DateTimeField({
  theme,
  value,
  onChange,
  includeTime = true,
  label,
}: Props) {
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const current = value ? new Date(value) : new Date();

  const applyDatePart = (picked: Date) => {
    const base = value ? new Date(value) : new Date();
    base.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
    if (!value && includeTime) {
      base.setMinutes(Math.ceil(base.getMinutes() / 5) * 5, 0, 0);
    }
    onChange(base.toISOString());
  };

  const applyTimePart = (picked: Date) => {
    const base = value ? new Date(value) : new Date();
    base.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    onChange(base.toISOString());
  };

  const handleNativeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      const mode = pickerMode;
      setPickerMode(null);
      if (event.type !== 'set' || !selected) return;
      if (mode === 'date') applyDatePart(selected);
      if (mode === 'time') applyTimePart(selected);
      return;
    }

    if (selected) {
      if (pickerMode === 'date') applyDatePart(selected);
      if (pickerMode === 'time') applyTimePart(selected);
    }
  };

  const nudgeDay = (days: number) => {
    const base = value ? new Date(value) : new Date();
    base.setDate(base.getDate() + days);
    onChange(base.toISOString());
  };

  const nudgeHour = (hours: number) => {
    const base = value ? new Date(value) : new Date();
    base.setHours(base.getHours() + hours, 0, 0, 0);
    onChange(base.toISOString());
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
        {value ? (
          <Pressable onPress={() => onChange(null)} hitSlop={8}>
            <Text style={[styles.clearText, { color: theme.danger }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.buttonRow}>
        <Pressable
          onPress={() => {
            if (Platform.OS === 'web') {
              nudgeDay(1);
            } else {
              setPickerMode(pickerMode === 'date' ? null : 'date');
            }
          }}
          style={[
            styles.pickerButton,
            {
              backgroundColor: value ? theme.primarySoft : theme.surfaceAlt,
              borderColor: pickerMode === 'date' ? theme.primary : theme.border,
            },
          ]}
        >
          <Ionicons
            name="calendar-outline"
            size={16}
            color={value ? theme.primary : theme.textMuted}
          />
          <Text style={[styles.pickerText, { color: value ? theme.text : theme.textMuted }]}>
            {value ? formatShortDate(current) : 'Pick date'}
          </Text>
        </Pressable>

        {includeTime ? (
          <Pressable
            onPress={() => {
              if (Platform.OS === 'web') {
                nudgeHour(1);
              } else {
                setPickerMode(pickerMode === 'time' ? null : 'time');
              }
            }}
            style={[
              styles.pickerButton,
              {
                backgroundColor: value ? theme.primarySoft : theme.surfaceAlt,
                borderColor: pickerMode === 'time' ? theme.primary : theme.border,
              },
            ]}
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={value ? theme.primary : theme.textMuted}
            />
            <Text style={[styles.pickerText, { color: value ? theme.text : theme.textMuted }]}>
              {value ? formatTime(current) : 'Pick time'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {Platform.OS === 'web' ? (
        <View style={styles.webNudgeRow}>
          <Pressable
            onPress={() => nudgeDay(-1)}
            style={[styles.nudgeChip, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
          >
            <Text style={[styles.nudgeText, { color: theme.textSecondary }]}>-1 day</Text>
          </Pressable>
          <Pressable
            onPress={() => nudgeDay(1)}
            style={[styles.nudgeChip, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
          >
            <Text style={[styles.nudgeText, { color: theme.textSecondary }]}>+1 day</Text>
          </Pressable>
          {includeTime ? (
            <>
              <Pressable
                onPress={() => nudgeHour(1)}
                style={[styles.nudgeChip, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
              >
                <Text style={[styles.nudgeText, { color: theme.textSecondary }]}>+1 hr</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      ) : null}

      {pickerMode && Platform.OS !== 'web' ? (
        <View style={Platform.OS === 'ios' ? [styles.iosPickerWrap, { backgroundColor: theme.surfaceAlt }] : undefined}>
          <DateTimePicker
            value={current}
            mode={pickerMode}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            themeVariant={theme.isDark ? 'dark' : 'light'}
            onChange={handleNativeChange}
          />
          {Platform.OS === 'ios' ? (
            <Pressable onPress={() => setPickerMode(null)} style={styles.iosDoneBtn}>
              <Text style={[styles.iosDoneText, { color: theme.primary }]}>Done</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 11.5,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  clearText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerButton: {
    flex: 1,
    minWidth: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  pickerText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 13.5,
  },
  webNudgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  nudgeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  nudgeText: {
    fontFamily: FONT_FAMILY.medium,
    letterSpacing: 0.4,
    fontSize: 12,
  },
  iosPickerWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: 6,
  },
  iosDoneBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  iosDoneText: {
    fontFamily: FONT_FAMILY.bold,
    letterSpacing: 0.4,
    fontSize: 15,
  },
});
