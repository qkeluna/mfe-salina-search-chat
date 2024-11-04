import { create } from 'zustand';

interface MyFilesStoreState {
  addMyFilesModalOpen: boolean;
  setAddMyFilesModalOpen: (value: boolean) => void;
  selectedFiles: string[];
  setSelectedFiles: (value: string[]) => void;
}

const useMyFilesStore = create<MyFilesStoreState>()((set) => ({
  addMyFilesModalOpen: false,
  setAddMyFilesModalOpen: (value: boolean) =>
    set({ addMyFilesModalOpen: value }),
  selectedFiles: [],
  setSelectedFiles: (value: string[]) => set({ selectedFiles: value }),
}));

export default useMyFilesStore;
