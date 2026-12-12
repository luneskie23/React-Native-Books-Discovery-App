import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React, { useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppHeader } from '../../../shared/components/AppHeader';
import { OfflineBanner } from '../../../shared/components/OfflineBanner';
import { EmptyState } from '../../../shared/components/ScreenStates';
import { useTheme } from '../../../shared/theme/ThemeContext';
import { Book } from '../../../shared/types/book';
import type { MainTabParamList } from '../../../shared/types/navigation';
import { logoutUser } from '../../auth/authSlice';
import { BookCard } from '../../books/components/BookCard';
import { removeFavouriteAndPersist } from '../favouritesSlice';

type Props = BottomTabScreenProps<MainTabParamList, 'FavouritesTab'>;

export const FavouritesScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const numColumns = width >= 720 ? 2 : 1;

  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.items);
  const isOffline = useAppSelector(state => state.network.isOffline);

  const handleOpenDetails = useCallback(
    (bookId: string) => {
      navigation.navigate('HomeTab', {
        screen: 'Details',
        params: { bookId },
      });
    },
    [navigation],
  );

  const handleRemoveFavourite = useCallback(
    (book: Book) => {
      dispatch(removeFavouriteAndPersist(book.id));
    },
    [dispatch],
  );

  const handleExploreBooks = useCallback(() => {
    navigation.navigate('HomeTab', { screen: 'HomeFeed' });
  }, [navigation]);

  const handleLogout = useCallback(() => {
    dispatch(logoutUser());
  }, [dispatch]);

  const countLabel =
    favourites.length === 1
      ? '1 saved book (available offline)'
      : `${favourites.length} saved books (available offline)`;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Favourites"
        subtitle={countLabel}
        onLogout={handleLogout}
      />
      <OfflineBanner visible={isOffline} />
      {favourites.length === 0 ? (
        <EmptyState
          icon="heart"
          title="No favourites yet"
          message="Tap the heart icon on any book to save it for offline reading."
          actionLabel="Discover Books"
          onAction={handleExploreBooks}
        />
      ) : (
        <FlatList
          key={`fav-grid-${numColumns}`}
          data={favourites}
          numColumns={numColumns}
          keyExtractor={item => item.id}
          contentContainerStyle={[
            styles.listContent,
            { padding: theme.spacing.lg },
          ]}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
          renderItem={({ item }) => (
            <View style={numColumns > 1 ? styles.gridItem : undefined}>
              <BookCard
                book={item}
                isFavourite
                onPress={handleOpenDetails}
                onToggleFavourite={handleRemoveFavourite}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  columnWrapper: {
    gap: 12,
  },
  gridItem: {
    flex: 1,
  },
});
