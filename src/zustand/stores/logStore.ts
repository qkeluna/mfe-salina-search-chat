import { IIPInfoResponse } from '@/lib/typings/IGeolocation';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface LogStoreState {
  logsParameter: IIPInfoResponse | undefined;
  lastFetchTimestamp: number | undefined;
  setLogsParameter: (value: IIPInfoResponse | undefined) => void;
  setLastFetchTimestamp: (timestamp: number) => void;
  shouldRefetch: () => boolean;
}

// Cache duration: 24 hours in milliseconds
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

export const useLogStore = create<LogStoreState>()(
  persist(
    (set, get) => ({
      logsParameter: undefined,
      lastFetchTimestamp: undefined,
      setLogsParameter: (value: IIPInfoResponse | undefined) => {
        set({ logsParameter: value });
      },
      setLastFetchTimestamp: (timestamp: number) => {
        set({ lastFetchTimestamp: timestamp });
      },
      shouldRefetch: () => {
        const { lastFetchTimestamp, logsParameter } = get();

        if (!logsParameter) {
          return true;
        }

        if (!lastFetchTimestamp) {
          return true;
        }

        // Check if cache has expired (24 hours)
        const now = Date.now();
        const timeSinceLastFetch = now - lastFetchTimestamp;
        return timeSinceLastFetch > CACHE_DURATION_MS;
      },
    }),
    {
      name: 'logStorage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        logsParameter: state.logsParameter,
        lastFetchTimestamp: state.lastFetchTimestamp,
      }),
    },
  ),
);
