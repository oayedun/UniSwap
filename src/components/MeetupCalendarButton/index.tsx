import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text } from 'react-native';

import { radius, spacing, typography } from '../../design-system';
import { useAppTheme } from '../../hooks/useAppTheme';
import { addMeetupToCalendar } from '../../services/meetupCalendar';

type MeetupCalendarButtonProps = {
  listingTitle: string;
  meetupAt: number;
  location: string;
};

const MeetupCalendarButton = ({ listingTitle, meetupAt, location }: MeetupCalendarButtonProps) => {
  const { colors } = useAppTheme();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCalendar = async () => {
    setIsAdding(true);
    try {
      await addMeetupToCalendar({ listingTitle, meetupAt, location });
    } catch (error) {
      Alert.alert(
        'Could not open calendar',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel='Add meetup to calendar'
      disabled={isAdding}
      onPress={handleAddToCalendar}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.accent },
        pressed && styles.pressed,
        isAdding && styles.disabled,
      ]}
    >
      {isAdding ? (
        <ActivityIndicator color={colors.textInverse} size='small' />
      ) : (
        <Text style={[styles.label, { color: colors.textInverse }]}>Add to calendar</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  disabled: {
    opacity: 0.65,
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});

export default MeetupCalendarButton;
