import { create, StateCreator } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { FileFromComputerProps } from '@/lib/typings/ILinkUpload';
import { UploadedProps } from '@/lib/typings/IUpload';
import { chatLang } from '@/lib/lang/chatLang';

type FilesToProcessProps = {
  id: string;
  file_name?: string;
  is_context_in_vector_db?: string | null;
};

export interface StoreState {
  uploadedTranscribePercentage: number;
  setUploadedTranscribePercentage: (percentage: number) => void;

  uploadedTranscriptPercentage: number;
  setUploadedTranscriptPercentage: (percentage: number) => void;

  uploadedDlpPercentage: number;
  setUploadedDlpPercentage: (percentage: number) => void;

  isVerifyingLink: boolean;
  setIsVerifyingLink: (response: boolean) => void;

  currentStateInWords: string;
  setCurrentStateInWords: (word: string) => void;

  downloadInProgress: boolean;
  setDownloadInProgress: (response: boolean) => void;

  totalPercentages: number[];

  resetState: () => void;

  filesToProcess: FilesToProcessProps[];
  setFileToProcess: (value: FilesToProcessProps) => void;

  filesFromComputer: FileFromComputerProps[];
  setFilesFromComputer: (value: FileFromComputerProps[]) => void;

  uploadToApp: UploadedProps;
  setUploadToApp: (response: UploadedProps) => void;

  clearUploadToApp: () => void;
}

const defaultState: FilesToProcessProps[] = [];
const defaultStateFilesFromComputer: FileFromComputerProps[] = [];

const defaultUploadToApp: UploadedProps = {
  UploadedFiles: [],
  currentChatRoomId: '',
};

const percentageInitialState = {
  uploadedTranscribePercentage: 0,
  uploadedTranscriptPercentage: 0,
  uploadedDlpPercentage: 0,
  currentStateInWords: chatLang.fileUploading,
  downloadInProgress: false,
};

const middleWare: StateCreator<StoreState> = (set) => ({
  ...percentageInitialState,

  totalPercentages: [],

  isVerifyingLink: false,
  setIsVerifyingLink: (response) => set({ isVerifyingLink: response }),

  setCurrentStateInWords: (word) => set({ currentStateInWords: word }),

  setUploadedTranscribePercentage: (percentage: number) =>
    set({
      uploadedTranscribePercentage: percentage,
    }),

  setUploadedTranscriptPercentage: (percentage: number) =>
    set({
      uploadedTranscriptPercentage: percentage,
    }),

  setUploadedDlpPercentage: (percentage: number) =>
    set({
      uploadedDlpPercentage: percentage,
    }),

  setDownloadInProgress: (response) => set({ downloadInProgress: response }),

  filesToProcess: defaultState,

  setFileToProcess: (newValue) =>
    set((state) => {
      // Check if the id already exists in the filesToProcess array
      const isDuplicate = state.filesToProcess.some(
        (file) => file.id === newValue.id,
      );

      if (!isDuplicate) {
        return {
          filesToProcess: [...state.filesToProcess, newValue], // Add the new value if it's not a duplicate
        };
      }

      return state; // Return the unchanged state if the value is a duplicate
    }),

  filesFromComputer: defaultStateFilesFromComputer,
  setFilesFromComputer: (files) => set({ filesFromComputer: files }),

  uploadToApp: defaultUploadToApp,
  setUploadToApp: (response: UploadedProps) =>
    set((state) => ({
      ...state,
      uploadToApp: { ...state.uploadToApp, ...response },
    })),

  resetState: () => set({ ...percentageInitialState }),

  clearUploadToApp: () => set({ uploadToApp: defaultUploadToApp }),
});

export const useUploadStore = create<StoreState>()(
  persist(middleWare, {
    name: 'salina-upload',
    storage: createJSONStorage(() => sessionStorage),
    // storage: createJSONStorage(() => localStorage),

    partialize: (state) => ({
      uploadToApp: state.uploadToApp,
    }),
    // partialize: (state) =>
    //   Object.fromEntries(
    //     Object.entries(state).filter(
    //       ([key]) => !['chatWithVideoHistory'].includes(key),
    //     ),
    //   ),
  }),
);
