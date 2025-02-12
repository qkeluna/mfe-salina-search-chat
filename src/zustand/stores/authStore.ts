import { IUser } from '@/lib/typings/IUser';
import { COMMON } from '@/shared/common/common';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { user } from '@/lib/static/defaultValues';
import { IToken } from '@/lib/typings/IAuth';

export interface StoreState {
  user: IUser;
  setUser: (value: IUser) => void;
  removeUser: () => void;

  salinaToken: IToken;
  setSalinaToken: (value: IToken) => void;
  removeSalinaToken: () => void;
}

export const useAuthStore = create<StoreState>()(
  persist(
    (set) => ({
      user,
      setUser: (value: IUser) => set({ user: value }),
      removeUser: () => set({ user }),
      salinaToken: { access_token: '', refresh_token: '' },
      setSalinaToken: (value: IToken) => set({ salinaToken: value }),
      removeSalinaToken: () =>
        set({ salinaToken: { access_token: '', refresh_token: '' } }),
    }),
    {
      name: COMMON.USER,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
