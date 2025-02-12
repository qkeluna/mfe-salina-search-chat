import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ILogsParams = {
  ip: string;
  city: string;
  region: string;
  country: string;
  country_name: string;
  country_code: string;
  country_code_iso3: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export interface LogStoreState {
  logsParameter: ILogsParams | undefined;
  setLogsParameter: (value: ILogsParams | undefined) => void;
}

export const useLogStore = create<LogStoreState>()(
  persist(
    (set) => ({
      logsParameter: undefined,
      setLogsParameter: (value: ILogsParams | undefined) =>
        set({ logsParameter: value }),
    }),
    {
      name: 'logStorage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        logsParameter: state.logsParameter,
      }),
    },
  ),
);
