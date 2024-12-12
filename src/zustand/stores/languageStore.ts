import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import { StateCreator, create } from 'zustand';

type SupportedLanguage = {
  yandex: LanguageProps[];
  sieve: LanguageProps[];
};

export interface StoreState {
  supportedLanguages: SupportedLanguage;
  setSupportedLanguages: (response: Partial<SupportedLanguage>) => void;
}

const middleWare: StateCreator<StoreState> = (set) => ({
  supportedLanguages: {
    sieve: [],
    yandex: [],
  },

  setSupportedLanguages: (response) =>
    set((state) => ({
      supportedLanguages: { ...state.supportedLanguages, ...response },
    })),
});

export const useSupportedLanguageStore = create<StoreState>()(middleWare);
