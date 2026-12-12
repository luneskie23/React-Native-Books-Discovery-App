import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  isOffline: boolean;
  lastOnlineAt: string | null;
}

const initialState: NetworkState = {
  isConnected: true,
  isInternetReachable: true,
  isOffline: false,
  lastOnlineAt: null,
};

function computeOffline(
  isConnected: boolean,
  isInternetReachable: boolean | null,
): boolean {
  if (!isConnected) {
    return true;
  }
  return isInternetReachable === false;
}

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setNetworkStatus(
      state,
      action: PayloadAction<{
        isConnected: boolean;
        isInternetReachable: boolean | null;
      }>,
    ) {
      const { isConnected, isInternetReachable } = action.payload;
      const offline = computeOffline(isConnected, isInternetReachable);
      state.isConnected = isConnected;
      state.isInternetReachable = isInternetReachable;
      state.isOffline = offline;
      if (!offline) {
        state.lastOnlineAt = new Date().toISOString();
      }
    },
  },
});

export const { setNetworkStatus } = networkSlice.actions;
export default networkSlice.reducer;
