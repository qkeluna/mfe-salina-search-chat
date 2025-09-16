import { create, StateCreator } from 'zustand';
import {
  LanguageProps,
  SelectedLanguage,
} from '@/lib/typings/ISelectedLanguage';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { createStoreWithSelectors } from './createStoreWithSelectors';

type OnDemandTranslationType = {
  inProgress: boolean;
  id: string;
};

export interface TranslatedMarkdownTextSplit {
  position_id: number;
  sentence: string;
}

export interface TranslatedMarkdownText {
  position_id_obj: number;
  splits: TranslatedMarkdownTextSplit[];
  token_count: number;
}

export interface UpdatedTranslatedMarkdownText {
  position_id: number;
  sentences: string;
}

interface TranslatedDocsMarkdown {
  splits: TranslatedMarkdownText[];
  _id: string;
  original_document_id: string;
}

export interface TranslatedFile {
  language: string;
  language_code: string;
}

interface TranslatedStoreType {
  selectedPlatform: string;
  setSelectedPlatform: (platform: string) => void;

  translationTargetLanguage: SelectedLanguage;
  setTranslationTargetLanguage: (language: SelectedLanguage) => void;

  isLoadingTranslation: boolean;
  setIsLoadingTranslation: (isLoading: boolean) => void;

  showTranslatedData: [];
  setShowTranslatedData: (data: any) => void;

  translatedMarkdownData: TranslatedDocsMarkdown;
  setTranslatedMarkdownData: (value: Partial<TranslatedDocsMarkdown>) => void;

  isTranslatingTranscript: boolean;
  setIsTranslatingTranscript: (data: boolean) => void;

  showTranslatedCloseCaption: ITranslatedCloseCaption[];
  setShowTranslatedCloseCaption: (data: any) => void;

  translatedProgress: number;
  setTranslatedProgress: (value: number) => void;

  translatedBy: String[];
  setTranslatedBy: (value: String[]) => void;

  hideTranslatedData: boolean;
  setHideTranslatedData: (value: boolean) => void;

  chunkTranslatedCloseCaption: any[];
  setChunkTranslatedCloseCaption: (value: any[]) => void;
  onDemandTranslation: OnDemandTranslationType;
  setOnDemandTranslation: (value: Partial<OnDemandTranslationType>) => void;

  translationService: string;
  setTranslationService: (value: string) => void;

  resetTranslatedData: () => void;
  resetTranslatedLanguage: () => void;

  fileTranslatedData: TranslatedFile[];
  setFileTranslatedData: (value: TranslatedFile[]) => void;

  isPolling: boolean;
  setIsPolling: (value: boolean) => void;
  currentPollingController: AbortController | null;
  setCurrentPollingController: (controller: AbortController | null) => void;

  selectedLanguage: LanguageProps;
  setSelectedLanguage: (language: LanguageProps) => void;
}

const LanguageInitialValue = {
  label: '',
  value: '',
};

const middleWare: StateCreator<TranslatedStoreType> = (set) => ({
  selectedPlatform: 'gpt',
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),

  translationService: 'gpt',
  setTranslationService: (service) => set({ translationService: service }),

  translationTargetLanguage: LanguageInitialValue,
  setTranslationTargetLanguage: (language: SelectedLanguage) =>
    set({ translationTargetLanguage: language }),

  isLoadingTranslation: false,
  setIsLoadingTranslation: (isLoading) =>
    set({ isLoadingTranslation: isLoading }),

  isTranslatingTranscript: false,
  setIsTranslatingTranscript: (isTranslatingTranscript) =>
    set({ isTranslatingTranscript }),

  // store translated data in transcript
  showTranslatedData: [],
  setShowTranslatedData: (data: any) => set({ showTranslatedData: data }),

  // store translated markdown data
  translatedMarkdownData: {
    splits: [],
    _id: '',
    original_document_id: '',
  },
  setTranslatedMarkdownData: (value) =>
    set((state) => ({
      ...state,
      translatedMarkdownData: { ...state.translatedMarkdownData, ...value },
    })),

  // store translated data in close caption
  showTranslatedCloseCaption: [],
  setShowTranslatedCloseCaption: (data: any) =>
    set({ showTranslatedCloseCaption: data }),

  translatedProgress: 0,
  setTranslatedProgress: (value: number) => set({ translatedProgress: value }),

  translatedBy: [],
  setTranslatedBy: (value) => set({ translatedBy: value }),

  hideTranslatedData: true,
  setHideTranslatedData: (value: boolean) => set({ hideTranslatedData: value }),

  chunkTranslatedCloseCaption: [],
  setChunkTranslatedCloseCaption: (value: any[]) =>
    set({ chunkTranslatedCloseCaption: value }),
  onDemandTranslation: {
    id: '',
    inProgress: false,
  },
  setOnDemandTranslation: (value) =>
    set((state) => ({
      onDemandTranslation: { ...state.onDemandTranslation, ...value },
    })),

  resetTranslatedData: () =>
    set({
      translationTargetLanguage: LanguageInitialValue,
      hideTranslatedData: true,
      isTranslatingTranscript: false,
    }),

  resetTranslatedLanguage: () =>
    set({
      translationTargetLanguage: LanguageInitialValue,
    }),

  // store already translated languages
  fileTranslatedData: [],
  setFileTranslatedData: (value: TranslatedFile[]) =>
    set({ fileTranslatedData: value }),

  // track polling progress for translating document
  isPolling: false,
  setIsPolling: (value: boolean) => set({ isPolling: value }),
  currentPollingController: null,
  setCurrentPollingController: (controller) =>
    set({ currentPollingController: controller }),

  // store both label and value of selected language
  selectedLanguage: LanguageInitialValue,
  setSelectedLanguage: (language: LanguageProps) =>
    set({ selectedLanguage: language }),
});

export const translatedStore = create<TranslatedStoreType>()(middleWare);

export const useTranslatedStore = createStoreWithSelectors(translatedStore);
