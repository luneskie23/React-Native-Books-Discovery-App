import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../shared/theme/ThemeContext';
import { Book } from '../../../shared/types/book';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';

interface BookCardProps {
  book: Book;
  isFavourite: boolean;
  onPress: (bookId: string) => void;
  onToggleFavourite: (book: Book) => void;
  style?: object;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
  style,
}) => {
  const { theme } = useTheme();

  return (
    <Pressable
      testID={`book-card-${book.id}`}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${book.title}`}
      onPress={() => onPress(book.id)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
          opacity: pressed ? 0.92 : 1,
        },
        style,
      ]}>
      <View
        style={[
          styles.coverContainer,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderRadius: theme.radii.sm,
          },
        ]}>
        {book.coverUrl ? (
          <Image
            source={{ uri: book.coverUrl }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        ) : (
          <AppIcon name="book" size={28} color={theme.colors.primary} />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text
            numberOfLines={2}
            style={[
              theme.typography.subtitle,
              styles.title,
              { color: theme.colors.textPrimary },
            ]}>
            {book.title}
          </Text>
          <FavouriteButton
            testID={`fav-toggle-${book.id}`}
            isFavourite={isFavourite}
            onPress={() => onToggleFavourite(book)}
          />
        </View>

        <Text
          numberOfLines={1}
          style={[
            theme.typography.caption,
            styles.authors,
            { color: theme.colors.textSecondary },
          ]}>
          {book.authors.join(', ')}
        </Text>

        <Text
          numberOfLines={2}
          style={[
            theme.typography.caption,
            styles.description,
            { color: theme.colors.textMuted },
          ]}>
          {book.description}
        </Text>

        <View style={styles.metaRow}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: theme.colors.accentSoft,
                borderRadius: theme.radii.pill,
              },
            ]}>
            <AppIcon
              name="bookmark"
              size={12}
              color={theme.colors.primary}
            />
            <Text
              numberOfLines={1}
              style={[
                theme.typography.label,
                { color: theme.colors.primary },
              ]}>
              {book.availabilityStatus}
            </Text>
          </View>

          {book.firstPublishYear ? (
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textMuted },
              ]}>
              {book.firstPublishYear}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    gap: 12,
    marginBottom: 12,
  },
  coverContainer: {
    width: 74,
    height: 110,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 4,
  },
  title: {
    flex: 1,
    paddingTop: 4,
  },
  authors: {
    marginTop: 2,
    fontWeight: '500',
  },
  description: {
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
    maxWidth: '75%',
  },
});
