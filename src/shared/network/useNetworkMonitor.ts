import NetInfo from '@react-native-community/netinfo';
import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchBooks } from '../../features/books/booksSlice';
import { setNetworkStatus } from './networkSlice';

/**
 * Monitors device connectivity via NetInfo, updates Redux network state,
 * and triggers an automatic book list refresh when transitioning offline -> online.
 */
export function useNetworkMonitor(): void {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const wasOfflineRef = useRef<boolean | null>(null);
  const authRef = useRef(isAuthenticated);
  authRef.current = isAuthenticated;

  useEffect(() => {
    const handleStateChange = (
      isConnected: boolean | null,
      isInternetReachable: boolean | null,
    ) => {
      const connected = Boolean(isConnected);
      const offline = !connected || isInternetReachable === false;

      dispatch(
        setNetworkStatus({
          isConnected: connected,
          isInternetReachable,
        }),
      );

      if (wasOfflineRef.current === true && !offline && authRef.current) {
        dispatch(fetchBooks({ isRefresh: true }));
      }
      wasOfflineRef.current = offline;
    };

    NetInfo.fetch().then(state => {
      handleStateChange(state.isConnected, state.isInternetReachable ?? null);
    });

    const unsubscribe = NetInfo.addEventListener(state => {
      handleStateChange(state.isConnected, state.isInternetReachable ?? null);
    });

    return () => {
      unsubscribe();
    };
  }, [dispatch]);
}
