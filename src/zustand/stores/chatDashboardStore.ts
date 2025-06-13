import { create } from 'zustand';

export interface ChatDashboardStore {
  moveModalOpen: boolean;
  setMoveModalOpen: (value: boolean) => void;
  selectedFolderId: string | undefined;
  setSelectedFolderId: (value: string) => void;
  selectedChatId: Array<string>;
  setSelectedChatId: (value: Array<string>) => void;
  createModalOpen: boolean;
  setCreateModalOpen: (value: boolean) => void;
  editFolderOpen: boolean;
  setEditFolderOpen: (value: boolean) => void;
  deleteFolderOpen: boolean;
  setDeleteFolderOpen: (value: boolean) => void;
  addToChatroomOpen: boolean;
  setAddToChatroomOpen: (value: boolean) => void;
  isBulkDelete: boolean;
  setIsBulkDelete: (value: boolean) => void;
  selectedChatrooms: string[];
  setSelectedChatrooms: (value: string[]) => void;
  openDeleteDialog: boolean;
  setOpenDeleteDialog: (value: boolean) => void;

  refetch: any;
  setRefetch: (value: any) => void;

  isDraggingActive: boolean;
  setIsDraggingActive: (value: boolean) => void;

  isUpdatingCollection: boolean;
  setIsUpdatingCollection: (value: boolean) => void;
}

export const useChatDashboardStore = create<ChatDashboardStore>()((set) => {
  return {
    moveModalOpen: false,
    setMoveModalOpen: (value: boolean) => set({ moveModalOpen: value }),
    selectedFolderId: undefined,
    setSelectedFolderId: (value?: string) => set({ selectedFolderId: value }),
    selectedChatId: [],
    setSelectedChatId: (value: string[]) => set({ selectedChatId: value }),
    createModalOpen: false,
    setCreateModalOpen: (value: boolean) => set({ createModalOpen: value }),
    editFolderOpen: false,
    setEditFolderOpen: (value: boolean) => set({ editFolderOpen: value }),
    deleteFolderOpen: false,
    setDeleteFolderOpen: (value: boolean) => set({ deleteFolderOpen: value }),
    addToChatroomOpen: false,
    setAddToChatroomOpen: (value: boolean) => set({ addToChatroomOpen: value }),
    isBulkDelete: false,
    setIsBulkDelete: (value: boolean) => set({ isBulkDelete: value }),
    selectedChatrooms: [],
    setSelectedChatrooms: (value: string[]) =>
      set({ selectedChatrooms: value }),
    openDeleteDialog: false,
    setOpenDeleteDialog: (value: boolean) => set({ openDeleteDialog: value }),

    refetch: () => {},
    setRefetch: (value: any) => set({ refetch: value }),

    isDraggingActive: false,
    setIsDraggingActive: (value: boolean) => set({ isDraggingActive: value }),

    isUpdatingCollection: false,
    setIsUpdatingCollection: (value: boolean) => set({ isUpdatingCollection: value }),
  };
});
