import { create } from 'zustand';

export type FolderStoreProps = {
  refetch: () => void;
  refetchAllFolders: () => void;
  isOpenModal: boolean;
  folderId: string;
  folderName: string;
  method: 'create' | 'update' | 'delete' | 'remove';

  hasFolders: boolean;
  redirect: string;
};

const folderInitialState: FolderStoreProps = {
  refetch: () => {},
  refetchAllFolders: () => {},
  isOpenModal: false,
  folderId: '',
  folderName: '',
  method: 'create',

  hasFolders: false,
  redirect: '',
};

export interface StoreState {
  folder: FolderStoreProps;
  setFolder: (response: Partial<FolderStoreProps>) => void;

  resetFolder: () => void;
}

export const useFolderStore = create<StoreState>()((set) => ({
  folder: folderInitialState,

  setFolder: (response) =>
    set((state) => ({ ...state, folder: { ...state.folder, ...response } })),

  resetFolder: () =>
    set((state) => ({
      ...state,
      folder: {
        ...folderInitialState,
        refetch: state.folder.refetch,
      },
    })),
}));
