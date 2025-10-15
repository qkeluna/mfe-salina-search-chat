import { shareInitialValues } from '@/lib/static/defaultValues';
// import { AiFillAlipaySquare } from 'react-icons/ai';
import { ChatModel } from '@/lib/typings/IBebotChatroom';
import { create, StateCreator } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface ContentItem {
  key: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface ModalConfig {
  modalOpen: boolean;
  modalChildren: JSX.Element | undefined;
  modalClass: string;
  onClose?: () => void;
  modalButtonClassName?: string;
}

export const modalConfigInitial = {
  modalOpen: false,
  modalChildren: undefined,
  modalClass: 'w-[46rem] pt-4 px-6 pb-8',
  onClose: undefined,
  modalButtonClassName: '',
};

interface Share {
  shareModalOpen: boolean;
  isShareMode: boolean;
  shareLink: string;
}

export interface MainStoreState {
  // Modal States
  modalConfig: ModalConfig;
  setModalConfig: (modalConfig: ModalConfig) => void;
  closeModal: (modalConfig?: ModalConfig, stayInModal?: boolean) => void;
  openSourceModal: boolean;
  setOpenSourceModal: (openSourceModal: boolean) => void;
  openUploadVideoModal: boolean;
  setOpenUploadVideoModal: (value: boolean) => void;
  isInactiveModalOpen: boolean;
  setIsInactiveModalOpen: (value: boolean) => void;

  // Message bar and Chat states
  share: Share;
  setShare: (share: Share) => void;
  selectedSearchSource?: ContentItem;
  setSelectedSearchSource: (value?: ContentItem) => void;
  searchPopoverOpen: boolean;
  setSearchPopoverOpen: (value: boolean) => void;
  selectedModel: string;
  setSelectedModel: (value: string) => void;
  generateImage?: boolean;
  setGenerateImage: (value: boolean) => void;
  query: string;
  setQuery: (value: string) => void;
  useImageGenerator: boolean; // for bebot image generation
  setUseImageGenerator: (value: boolean) => void;
  selectedPlatform: 'bebot' | 'salina' | 'kurii';
  setSelectedPlatform: (value: 'bebot' | 'salina' | 'kurii') => void;
  selectedModelObject: ChatModel | undefined;
  setSelectedModelObject: (value: ChatModel | undefined) => void;
  activePdfID: any | undefined;
  setActivePdfID: (value: any | undefined) => void;
  currentPage: number;
  setCurrentPage: (value: number) => void;
  isFileUploadLoading: boolean;
  setIsFileUploadLoading: (value: boolean) => void;
  hasFiles: boolean;
  setHasFiles: (value: boolean) => void;
  querySentence: string[];
  setQuerySentence: (value: string[]) => void;
  isReferenceClicked: boolean;
  setIsReferenceClicked: (value: boolean) => void;

  // Sidebar states
  showAgentSidebar: boolean;
  setShowAgentSidebar: (value: boolean) => void;
  disableAgentSidebar: boolean;
  setDisableAgentSidebar: (value: boolean) => void;
  showFilesSidebar: boolean;
  setShowFilesSidebar: (value: boolean) => void;
  showDocumentChat: boolean;
  setShowDocumentChat: (value: boolean) => void;
  showPdfViewer: boolean;
  setShowPdfViewer: (value: boolean) => void;
  showMakeWithAiContent: boolean;
  setShowMakeWithAiContent: (value: boolean) => void;
  showActivitySidebar: boolean;
  setShowActivitySidebar: (value: boolean) => void;
  showWorkNoteSidebar: boolean;
  setShowWorkNoteSidebar: (value: boolean) => void;
  activeIcon: string[];
  setActiveIcon: (value: string[]) => void;
  addActiveIcon: (value: string) => void;
  removeActiveIcon: (value: string) => void;
  toggleActiveIcon: ({
    value,
    pathname,
  }: {
    value: string;
    pathname: string;
  }) => void;
  resetActiveIcon: () => void;

  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;

  resetMainStore: () => void;
}

const middleWare: StateCreator<MainStoreState> = (set, get) => ({
  // Modal States

  // Main modal store to handle display of different modals
  modalConfig: modalConfigInitial,
  setModalConfig: (modalConfig: ModalConfig) => set({ modalConfig }),

  closeModal: (modalConfig?: ModalConfig, stayInModal?: boolean) => {
    if (modalConfig?.onClose) {
      modalConfig.onClose();
    }

    if (!stayInModal) {
      set({
        modalConfig: modalConfigInitial,
      });
    }
  },

  openSourceModal: false,
  setOpenSourceModal: (openSourceModal: boolean) => set({ openSourceModal }),

  openUploadVideoModal: false,
  setOpenUploadVideoModal: (value: boolean) =>
    set({ openUploadVideoModal: value }),

  isInactiveModalOpen: false,
  setIsInactiveModalOpen: (value: boolean) =>
    set({ isInactiveModalOpen: value }),

  // Message bar and Chat states

  share: shareInitialValues,
  setShare: (share: Share) => set({ share }),

  selectedSearchSource: undefined,
  setSelectedSearchSource: (value?: ContentItem) =>
    set({ selectedSearchSource: value }),

  searchPopoverOpen: false,
  setSearchPopoverOpen: (value: boolean) => set({ searchPopoverOpen: value }),

  selectedModel: 'gpt-4o',
  setSelectedModel: (value: string) => set({ selectedModel: value }),

  generateImage: false,
  setGenerateImage: (value: boolean) => set({ generateImage: value }),

  query: '',
  setQuery: (value: string) => set({ query: value }),

  useImageGenerator: false,
  setUseImageGenerator: (value: boolean) => set({ useImageGenerator: value }),

  selectedPlatform: 'bebot',
  setSelectedPlatform: (value: 'bebot' | 'salina' | 'kurii') =>
    set({ selectedPlatform: value }),

  selectedModelObject: undefined,
  setSelectedModelObject: (value: ChatModel | undefined) =>
    set({ selectedModelObject: value }),

  activePdfID: '',
  setActivePdfID: (value: any | undefined) => set({ activePdfID: value }),
  currentPage: 1,
  setCurrentPage: (value: number) => set({ currentPage: value }),

  isFileUploadLoading: false,
  setIsFileUploadLoading: (value: boolean) =>
    set({ isFileUploadLoading: value }),

  hasFiles: false,
  setHasFiles: (value: boolean) => set({ hasFiles: value }),

  querySentence: [],
  setQuerySentence: (value: string[]) => set({ querySentence: value }),

  isReferenceClicked: false,
  setIsReferenceClicked: (value: boolean) => set({ isReferenceClicked: value }),

  // Sidebar states

  showAgentSidebar: false,
  setShowAgentSidebar: (value: boolean) => set({ showAgentSidebar: value }),

  disableAgentSidebar: false,
  setDisableAgentSidebar: (value: boolean) =>
    set({ disableAgentSidebar: value }),

  showFilesSidebar: false,
  setShowFilesSidebar: (value: boolean) => set({ showFilesSidebar: value }),

  showDocumentChat: false,
  setShowDocumentChat: (value: boolean) => set({ showDocumentChat: value }),

  showPdfViewer: false,
  setShowPdfViewer: (value: boolean) => set({ showPdfViewer: value }),

  showMakeWithAiContent: true,
  setShowMakeWithAiContent: (value: boolean) =>
    set({ showMakeWithAiContent: value }),

  showActivitySidebar: true,
  setShowActivitySidebar: (value: boolean) =>
    set({ showActivitySidebar: value }),

  showWorkNoteSidebar: false,
  setShowWorkNoteSidebar: (value: boolean) =>
    set({ showWorkNoteSidebar: value }),

  activeIcon: [],
  setActiveIcon: (value: string[]) => set({ activeIcon: value }),

  addActiveIcon: (value: string) =>
    set((state) => {
      const currentActiveIcons = [...state.activeIcon];
      const sidebarIcons = [
        'activity-tracker',
        'files',
        'agents',
        'notes',
        'worknote',
      ];

      // if sidebar icon, filter out any existing sidebar icon and add the new one
      if (sidebarIcons.includes(value)) {
        const filteredIcons = currentActiveIcons.filter(
          (icon) => !sidebarIcons.includes(icon),
        );
        return { activeIcon: [...filteredIcons, value] };
      }

      // for other icons like chat and pdf, add if not already present
      if (!currentActiveIcons.includes(value)) {
        return { activeIcon: [...currentActiveIcons, value] };
      }

      return { activeIcon: currentActiveIcons };
    }),

  removeActiveIcon: (value: string) =>
    set((state) => ({
      activeIcon: state.activeIcon.filter((icon) => icon !== value),
    })),

  // Old toggle active icon logic with handler for 3 active icons in document chat
  // toggleActiveIcon: ({
  //   value,
  //   pathname,
  // }: {
  //   value: string;
  //   pathname: string;
  // }) =>
  //   set((state) => {
  //     const currentActiveIcons = [...state.activeIcon];

  //     // when in TranslateAI or normal chatroom, only 1 icon can be active
  //     if (
  //       pathname.includes('document/makewithai') ||
  //       pathname.includes('document/translate') ||
  //       pathname === MAIN_ROUTES.CHAT
  //     ) {
  //       if (currentActiveIcons.includes(value)) {
  //         return {
  //           activeIcon: currentActiveIcons.filter((icon) => icon !== value),
  //         };
  //       }

  //       if (get().showPdfViewer && pathname === MAIN_ROUTES.CHAT) {
  //         set({ showPdfViewer: false });
  //       }
  //       return { activeIcon: [value] };
  //     }

  //     // normal document mode logic chat is always active
  //     if (value === 'chat') {
  //       return { activeIcon: currentActiveIcons };
  //     }

  //     // if pdf, remove activity-tracker and add pdf
  //     if (value === 'pdf') {
  //       if (currentActiveIcons.includes('pdf')) {
  //         set({ showPdfViewer: false });
  //         return {
  //           activeIcon: currentActiveIcons.filter((icon) => icon !== 'pdf'),
  //         };
  //       }

  //       set({ showPdfViewer: true });
  //       return {
  //         activeIcon: [
  //           ...currentActiveIcons.filter((icon) => icon !== 'activity-tracker'),
  //           'pdf',
  //         ],
  //       };
  //     }

  //     // handle sidebar icons
  //     if (SIDEBAR_ICONS.includes(value)) {
  //       if (currentActiveIcons.includes(value)) {
  //         // special case if files is selected and in chat, remove pdf together with files
  //         if (
  //           value === 'files' &&
  //           pathname.includes(MAIN_ROUTES.CHAT) &&
  //           get().showPdfViewer
  //         ) {
  //           const filteredIcons = currentActiveIcons.filter(
  //             (icon) =>
  //               !SIDEBAR_ICONS.includes(icon) &&
  //               icon !== 'pdf' &&
  //               icon !== value,
  //           );

  //           set({ showPdfViewer: false });

  //           return { activeIcon: [...filteredIcons] };
  //         }

  //         return {
  //           activeIcon: currentActiveIcons.filter((icon) => icon !== value),
  //         };
  //       }

  //       // special case if activity-tracker is selected, remove PDF
  //       if (value === 'activity-tracker') {
  //         const filteredIcons = currentActiveIcons.filter(
  //           (icon) => !SIDEBAR_ICONS.includes(icon) && icon !== 'pdf',
  //         );

  //         if (get().showPdfViewer) {
  //           set({ showPdfViewer: false });
  //         }

  //         return { activeIcon: [...filteredIcons, value] };
  //       }

  //       // for other sidebar icons, remove any existing sidebar icon and add the new one
  //       const filteredIcons = currentActiveIcons.filter(
  //         (icon) => !SIDEBAR_ICONS.includes(icon),
  //       );
  //       return { activeIcon: [...filteredIcons, value] };
  //     }

  //     // toggle normally for other icons like pip
  //     if (currentActiveIcons.includes(value)) {
  //       return {
  //         activeIcon: currentActiveIcons.filter((icon) => icon !== value),
  //       };
  //     }
  //     return { activeIcon: [...currentActiveIcons, value] };
  //   }),

  toggleActiveIcon: ({
    value,
    pathname,
  }: {
    value: string;
    pathname: string;
  }) =>
    set((state) => {
      const currentActiveIcons = [...state.activeIcon];

      if (value === 'pdf' && !get().showPdfViewer) {
        set({ showPdfViewer: true });
      }

      // ✅ Handle worknote and viewworknote as mutually exclusive
      if (value === 'worknote' || value === 'viewworknote') {
        // If clicking the same icon that's already active, close it
        if (currentActiveIcons.includes(value)) {
          return {
            activeIcon: currentActiveIcons.filter((icon) => icon !== value),
          };
        }

        // If clicking the other worknote icon, close the other one and open this one
        const otherWorknoteIcon =
          value === 'worknote' ? 'viewworknote' : 'worknote';
        const filteredIcons = currentActiveIcons.filter(
          (icon) => icon !== otherWorknoteIcon,
        );
        return { activeIcon: [...filteredIcons, value] };
      }

      // For document chat routes chat is always active
      if (pathname.includes('chats/document/chat')) {
        if (currentActiveIcons.includes(value)) {
          // Remove the value but keep chat
          const filteredIcons = currentActiveIcons.filter(
            (icon) => icon !== value,
          );
          if (!filteredIcons.includes('chat')) {
            filteredIcons.push('chat');
          }
          if (value === 'pdf' && get().showPdfViewer) {
            set({ showPdfViewer: false });
          }
          return { activeIcon: filteredIcons };
        }

        // Add the value and chat
        const newIcons = [value];
        if (!newIcons.includes('chat')) {
          newIcons.push('chat');
        }

        return { activeIcon: newIcons };
      }

      // For non-document routes, toggle normally

      if (currentActiveIcons.includes(value)) {
        return {
          activeIcon: currentActiveIcons.filter((icon) => icon !== value),
        };
      }

      if (value !== 'pdf' && get().showPdfViewer) {
        set({ showPdfViewer: false });
      }

      // ✅ When opening a new icon (except 'notes'), close 'notes' if it's active
      // This ensures only one sidebar is open at a time
      if (value !== 'notes' && currentActiveIcons.includes('notes')) {
        return {
          activeIcon: [value],
        };
      }

      return { activeIcon: [value] };
    }),

  resetActiveIcon: () => set({ activeIcon: [] }),

  isSidebarOpen: false,
  setIsSidebarOpen: (value) => set({ isSidebarOpen: value }),

  resetMainStore: () => {
    set({
      showAgentSidebar: false,
      showPdfViewer: false,
      activePdfID: '',
      selectedSearchSource: undefined,
      selectedModel: 'gpt-4o',
      generateImage: false,
      activeIcon: [],
      useImageGenerator: false,
      share: {
        shareModalOpen: false,
        isShareMode: false,
        shareLink: '',
      },
    });
  },
});

export const mainStore = create<MainStoreState>()(
  persist(middleWare, {
    name: 'salina-mainStore',
    storage: createJSONStorage(() => sessionStorage),

    partialize: (state) => ({
      selectedModel: state.selectedModel,
    }),
  }),
);

export const useMainStore = createStoreWithSelectors(mainStore);
