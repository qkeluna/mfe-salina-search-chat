import { create } from 'zustand';

type SingleFileProps = {
  refetch: () => void;
  isOpenModal: boolean;
  fileId: string;
  fileName: string;
  method: 'update' | 'delete';

  hasFiles: boolean;
};

type PdfViewProps = {
  url: string;
  fileName: string;
  fileId?: string;
};

export interface StoreState {
  fileList: File[];
  setFileList: (value: File[]) => void;
  currentFileId?: string;
  setCurrentFileId: (value?: string) => void;
  fileIdError: string;
  setFileIdError: (value: string) => void;
  multipleFiles: [];

  setMultipleFiles: (value: any) => void;
  multipleFileId: string;
  setMultipleFileId: (value: string) => void;
  singleFile: SingleFileProps;
  setSingleFile: (response: Partial<SingleFileProps>) => void;

  resetSingleFile: () => void;
  resetValues: () => void;

  isListLayout: boolean;
  setIsListLayout: (value: boolean) => void;

  pdfViewerDetailes: PdfViewProps;
  setPdfViewerDetailes: (response: Partial<PdfViewProps>) => void;

  binaryFile: any[];
  setBinaryFile: (value: any[]) => void;

  activeSortFiles: string;
  setActiveSortFiles: (value: string) => void;
}

const SingleFileInitialState: SingleFileProps = {
  refetch: () => {},
  isOpenModal: false,
  fileId: '',
  fileName: '',
  method: 'update',

  hasFiles: false,
};

const pdfViewerDetailesInitialState: PdfViewProps = {
  url: '',
  fileName: '',
};

export const useFileStore = create<StoreState>()((set) => {
  const initialCurrentFileId = sessionStorage.getItem('currentFileId');
  return {
    fileList: [],
    setFileList: (value: any) => set({ fileList: value }),
    currentFileId: initialCurrentFileId || undefined,
    setCurrentFileId: (value?: string) => {
      set({ currentFileId: value });
      sessionStorage.setItem('currentFileId', value || '');
    },
    fileIdError: '',
    setFileIdError: (value: string) => set({ fileIdError: value }),
    multipleFiles: [],
    setMultipleFiles: (value: any) => set({ multipleFiles: value }),
    multipleFileId: '',
    setMultipleFileId: (value: string) => set({ multipleFileId: value }),
    singleFile: SingleFileInitialState,
    setSingleFile: (response) =>
      set((state) => ({
        ...state,
        singleFile: { ...state.singleFile, ...response },
      })),

    resetSingleFile: () =>
      set((state) => ({
        ...state,
        singleFile: {
          ...SingleFileInitialState,
          refetch: state.singleFile.refetch,
        },
      })),
    resetValues: () => {
      set({
        currentFileId: '',
        multipleFiles: [],
        multipleFileId: '',
        singleFile: SingleFileInitialState,
        fileList: [],
      });
    },
    isListLayout: false,
    setIsListLayout: (response) => set({ isListLayout: response }),

    pdfViewerDetailes: pdfViewerDetailesInitialState,
    setPdfViewerDetailes: (response) =>
      set((state) => ({
        ...state,
        pdfViewerDetailes: { ...state.pdfViewerDetailes, ...response },
      })),

    binaryFile: [],
    setBinaryFile: (value) => set({ binaryFile: value }),

    activeSortFiles: 'date-created-desc',
    setActiveSortFiles: (value) => set({ activeSortFiles: value }),
  };
});
