import { create } from 'zustand';

export interface CustomFile extends File {
  id?: number; // add id for each file
  deleted?: boolean;
  filePath?: string;
  uploadId?: string;
}

interface InstructBotFileState {
  fileAttachment: CustomFile[];
  setFileAttachment: (files: CustomFile[]) => void;
  deleteFileById: (id: number) => void;
  deleteFileAttachment: (index: number) => void;
  addFile: (index: number, filePath: string, uploadId: string) => void;

  isFileUploadProgressError: boolean;
  setIsFileUploadProgressError: (value: boolean) => void;
  fileUploadStatus: string;
  setFileUploadStatus: (value: string) => void;
  isFileDeleting: boolean;
  setIsFileDeleting: (value: boolean) => void;
  isUploadingFile: boolean;
  setIsUploadingFile: (value: boolean) => void;
  isUploadingVideo: boolean;
  setIsUploadingVideo: (value: boolean) => void;
  fileErrorMessage: string;
  setFileErrorMessage: (value: string) => void;
  s3url: string[];
  setS3url: (value: string) => void;
  removeS3urlByIndex: (index: number) => void;
  filePath: string[];
  setFilePath: (value: string) => void;
}

const useInstructBotFileStore = create<InstructBotFileState>((set) => ({
  fileAttachment: [],
  setFileAttachment: (files) => set({ fileAttachment: files }),
  deleteFileById: (id) =>
    set((state) => ({
      fileAttachment: state.fileAttachment.filter((file) => file.id !== id),
    })),
  deleteFileAttachment: (index) =>
    set((state) => {
      const newFileAttachment = [...state.fileAttachment];
      if (newFileAttachment[index]) {
        newFileAttachment[index].deleted = true;
      }
      return { fileAttachment: newFileAttachment };
    }),
  addFile: (index: number, filePath: string, uploadId: string) =>
    set((state) => {
      const newFileAttachment = [...state.fileAttachment];
      if (newFileAttachment[index]) {
        newFileAttachment[index].filePath = filePath;
        newFileAttachment[index].uploadId = uploadId;
      }
      return { fileAttachment: newFileAttachment };
    }),

  isFileUploadProgressError: false,
  setIsFileUploadProgressError: (value) =>
    set({ isFileUploadProgressError: value }),
  fileUploadStatus: '',
  setFileUploadStatus: (value) => set({ fileUploadStatus: value }),
  isFileDeleting: false,
  setIsFileDeleting: (value) => set({ isFileDeleting: value }),
  isUploadingFile: false,
  setIsUploadingFile: (value) => set({ isUploadingFile: value }),
  isUploadingVideo: false,
  setIsUploadingVideo: (value) => set({ isUploadingVideo: value }),
  fileErrorMessage: '',
  setFileErrorMessage: (value) => set({ fileErrorMessage: value }),
  s3url: [],
  setS3url: (value) =>
    set((state) => ({
      s3url: [...state.s3url, value],
    })),
  removeS3urlByIndex: (index) =>
    set((state) => {
      const newS3url = [...state.s3url];
      newS3url.splice(index, 1);
      return { s3url: newS3url };
    }),
  filePath: [],
  setFilePath: (value) =>
    set((state) => ({
      filePath: [...state.filePath, value],
    })),
}));

export default useInstructBotFileStore;
