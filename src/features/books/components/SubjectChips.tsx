import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../../shared/theme/ThemeContext';
import { BOOK_SUBJECTS, BookSubjectKey } from '../booksApi';

interface SubjectChipsProps {
  selected: BookSubjectKey;
  disabled?: boolean;
  onSelect: (subject: BookSubjectKey) => void;
}

export const SubjectChips: React.FC<SubjectChipsProps> = ({
  selected,
  disabled = false,
  onSelect,
}) => {
  const { theme } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.sm },
      ]}>
      {BOOK_SUBJECTS.map(item => {
        const isActive = item.key === selected;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive, disabled }}
            disabled={disabled}
            onPress={() => onSelect(item.key)}
            style={[
              styles.chip,
              {
                minHeight: theme.touchTarget.minSize - 4,
                borderRadius: theme.radii.pill,
                backgroundColor: isActive
                  ? theme.colors.primary
                  : theme.colors.surface,
                borderColor: isActive
                  ? theme.colors.primary
                  : theme.colors.border,
              },
              disabled && !isActive && styles.chipDisabled,
            ]}>
            <Text
              style={[
                theme.typography.label,
                {
                  color: isActive
                    ? theme.colors.primaryText
                    : theme.colors.textSecondary,
                },
              ]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  chipDisabled: {
    opacity: 0.5,
  },
});
