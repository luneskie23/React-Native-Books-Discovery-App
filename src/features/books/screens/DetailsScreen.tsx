import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon } from '../../../shared/components/AppIcon';
import { OfflineBanner } from '../../../shared/components/OfflineBanner';
import {
  ErrorState,
  LoadingState,
} from '../../../shared/components/ScreenStates';
import { useTheme } from '../../../shared/theme/ThemeContext';
import type { HomeStackParamList } from '../../../shared/types/navigation';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { toggleFavouriteAndPersist } from '../../favourites/favouritesSlice';
import { fetchBookDetails } from '../booksSlice';

type Props = NativeStackScreenProps<HomeStackParamList, 'Details'>;

export const DetailsScreen: React.FC<Props> = ({ route }) => {
  const { bookId } = route.params;
  const { theme } = useTheme();
  const dispatch = useAppDispatch();

  const detail = useAppSelector(state => state.books.detailsById[bookId]);
  const { detailsLoading, detailsError } = useAppSelector(state => state.books);
  const isOffline = useAppSelector(state => state.network.isOffline);
  const isFavourite = useAppSelector(state =>
    state.favourites.items.some(item => item.id === bookId),
  );

  useEffect(() => {
    dispatch(fetchBookDetails(bookId));
  }, [dispatch, bookId]);

  const handleRetry = () => {
    dispatch(fetchBookDetails(bookId));
  };

  const handleToggleFavourite = () => {
    if (!detail) {
      return;
    }
    dispatch(
      toggleFavouriteAndPersist({
        id: detail.id,
        title: detail.title,
        authors: detail.authors,
        coverUrl: detail.coverUrl,
        firstPublishYear: detail.firstPublishYear,
        subjects: detail.subjects,
        description: detail.description,
        availabilityStatus: detail.availabilityStatus,
      }),
    );
  };

  if (detailsLoading && !detail) {
    return (
      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}>
        <OfflineBanner visible={isOffline} />
        <LoadingState message="Loading book details..." />
      </SafeAreaView>
    );
  }

  if (detailsError && !detail) {
    return (
      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}>
        <OfflineBanner visible={isOffline} />
        <ErrorState
          title="Unable to load details"
          message={detailsError}
          onRetry={handleRetry}
        />
      </SafeAreaView>
    );
  }

  if (!detail) {
    return null;
  }

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <OfflineBanner visible={isOffline} />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: theme.spacing.lg },
        ]}>
        <View style={styles.innerContainer}>
          <View style={styles.heroRow}>
            <View
              style={[
                styles.coverFrame,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderRadius: theme.radii.md,
                  borderColor: theme.colors.border,
                },
              ]}>
              {detail.coverUrl ? (
                <Image
                  source={{ uri: detail.coverUrl }}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              ) : (
                <AppIcon name="book" size={40} color={theme.colors.primary} />
              )}
            </View>

            <View style={styles.heroMeta}>
              <Text
                style={[
                  theme.typography.title,
                  { color: theme.colors.textPrimary },
                ]}>
                {detail.title}
              </Text>
              <Text
                style={[
                  theme.typography.subtitle,
                  styles.authors,
                  { color: theme.colors.textSecondary },
                ]}>
                by {detail.authors.join(', ')}
              </Text>

              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: theme.colors.accentSoft,
                    borderRadius: theme.radii.pill,
                  },
                ]}>
                <AppIcon
                  name="bookmark"
                  size={13}
                  color={theme.colors.primary}
                />
                <Text
                  style={[
                    theme.typography.label,
                    { color: theme.colors.primary },
                  ]}>
                  {detail.availabilityStatus}
                </Text>
              </View>

              {detail.pageCountInfo ? (
                <Text
                  style={[
                    theme.typography.caption,
                    styles.publishInfo,
                    { color: theme.colors.textMuted },
                  ]}>
                  {detail.pageCountInfo}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.favouriteRow}>
            <FavouriteButton
              testID="details-favourite-button"
              isFavourite={isFavourite}
              onPress={handleToggleFavourite}
              showLabel
              style={styles.favouriteButtonFull}
            />
          </View>

          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.lg,
                padding: theme.spacing.lg,
              },
            ]}>
            <Text
              style={[
                theme.typography.heading,
                styles.sectionTitle,
                { color: theme.colors.textPrimary },
              ]}>
              About this book
            </Text>
            <Text
              style={[
                theme.typography.body,
                { color: theme.colors.textSecondary },
              ]}>
              {detail.description}
            </Text>
          </View>

          {detail.subjects.length > 0 ? (
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                  padding: theme.spacing.lg,
                },
              ]}>
              <Text
                style={[
                  theme.typography.heading,
                  styles.sectionTitle,
                  { color: theme.colors.textPrimary },
                ]}>
                Subjects
              </Text>
              <View style={styles.tagWrap}>
                {detail.subjects.map(tag => (
                  <View
                    key={tag}
                    style={[
                      styles.tag,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderRadius: theme.radii.pill,
                      },
                    ]}>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary },
                      ]}>
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {detail.excerpts.length > 0 ? (
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                  padding: theme.spacing.lg,
                },
              ]}>
              <Text
                style={[
                  theme.typography.heading,
                  styles.sectionTitle,
                  { color: theme.colors.textPrimary },
                ]}>
                Excerpt
              </Text>
              {detail.excerpts.map((excerpt, index) => (
                <Text
                  key={`${index}-${excerpt.slice(0, 12)}`}
                  style={[
                    theme.typography.body,
                    styles.excerptText,
                    { color: theme.colors.textSecondary },
                  ]}>
                  "{excerpt}"
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  heroRow: {
    flexDirection: 'row',
    gap: 16,
  },
  coverFrame: {
    width: 112,
    height: 168,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  heroMeta: {
    flex: 1,
    justifyContent: 'center',
  },
  authors: {
    marginTop: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 10,
    gap: 5,
  },
  publishInfo: {
    marginTop: 8,
  },
  favouriteRow: {
    marginTop: 20,
    marginBottom: 16,
  },
  favouriteButtonFull: {
    width: '100%',
  },
  sectionCard: {
    borderWidth: 1,
    marginBottom: 14,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  excerptText: {
    fontStyle: 'italic',
    marginBottom: 8,
  },
});
