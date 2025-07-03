import { shareInitialValues } from '@/lib/static/defaultValues';
// import { AiFillAlipaySquare } from 'react-icons/ai';
import { ChatModel } from '@/lib/typings/IBebotChatroom';
import { create, StateCreator } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStoreWithSelectors } from './createStoreWithSelectors';

interface ContentItem {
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

export interface MarkdownTextSplit {
  position_id: number;
  sentences: string;
}

export interface MarkdownText {
  position_id: number;
  splits: MarkdownTextSplit[];
  token_count: number;
}

export interface MainStoreState {
  openSourceModal: boolean;
  setOpenSourceModal: (openSourceModal: boolean) => void;
  isInactiveModalOpen: boolean;
  setIsInactiveModalOpen: (value: boolean) => void;
  selectedSearchSource?: ContentItem;
  setSelectedSearchSource: (value?: ContentItem) => void;
  searchPopoverOpen: boolean;
  setSearchPopoverOpen: (value: boolean) => void;

  selectedModel: string;
  setSelectedModel: (value: string) => void;

  selectedModelObject: ChatModel | undefined;
  setSelectedModelObject: (value: ChatModel | undefined) => void;

  generateImage?: boolean;
  setGenerateImage: (value: boolean) => void;
  query: string;
  setQuery: (value: string) => void;
  showAgentSidebar: boolean;
  setShowAgentSidebar: (value: boolean) => void;
  disableAgentSidebar: boolean;
  setDisableAgentSidebar: (value: boolean) => void;
  showFilesSidebar: boolean;
  setShowFilesSidebar: (value: boolean) => void;
  showDocumentChat: boolean;
  setShowDocumentChat: (value: boolean) => void;
  useImageGenerator: boolean; // for bebot image generation
  setUseImageGenerator: (value: boolean) => void;
  // will Move if needed
  showPdfViewer: boolean;
  setShowPdfViewer: (value: boolean) => void;
  showMakeWithAiContent: boolean;
  setShowMakeWithAiContent: (value: boolean) => void;
  activePdfID: any | undefined;
  setActivePdfID: (value: any | undefined) => void;
  modalConfig: ModalConfig;
  setModalConfig: (modalConfig: ModalConfig) => void;
  closeModal: (modalConfig?: ModalConfig, stayInModal?: boolean) => void;

  share: Share;
  setShare: (share: Share) => void;
  resetMainStore: () => void;
  selectedPlatform: 'bebot' | 'salina' | 'kurii';
  setSelectedPlatform: (value: 'bebot' | 'salina' | 'kurii') => void;
  openUploadVideoModal: boolean;
  setOpenUploadVideoModal: (value: boolean) => void;
  isFileUploadLoading: boolean;
  setIsFileUploadLoading: (value: boolean) => void;

  isCopyInProgress: boolean;
  setIsCopyInProgress: (value: boolean) => void;

  hasFiles: boolean;
  setHasFiles: (value: boolean) => void;
  showActivitySidebar: boolean;
  setShowActivitySidebar: (value: boolean) => void;

  querySentence: string[];
  setQuerySentence: (value: string[]) => void;

  activePdfTab: 'pdf' | 'document';
  setActivePdfTab: (value: 'pdf' | 'document') => void;

  highlightedBlockId: number | null;
  setHighlightedBlockId: (id: number | null) => void;

  isReferenceClicked: boolean;
  setIsReferenceClicked: (value: boolean) => void;

  activeIcon: string[];
  setActiveIcon: (value: string[]) => void;
  addActiveIcon: (value: string) => void;
  resetActiveIcon: () => void;
}

const middleWare: StateCreator<MainStoreState> = (set) => ({
  openSourceModal: false,
  setOpenSourceModal: (openSourceModal: boolean) => set({ openSourceModal }),

  modalConfig: modalConfigInitial,
  setModalConfig: (modalConfig: ModalConfig) => set({ modalConfig }),

  share: shareInitialValues,
  setShare: (share: Share) => set({ share }),

  closeModal: (modalConfig?: ModalConfig, stayInModal?: boolean) => {
    if (modalConfig?.onClose) {
      // console.log('retres');
      modalConfig.onClose();
    }

    if (!stayInModal) {
      set({
        modalConfig: modalConfigInitial,
      });
    }
  },

  isInactiveModalOpen: false,
  setIsInactiveModalOpen: (value: boolean) =>
    set({ isInactiveModalOpen: value }),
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
  activePdfID: '',
  setActivePdfID: (value: any | undefined) => set({ activePdfID: value }),
  useImageGenerator: false,
  setUseImageGenerator: (value: boolean) => set({ useImageGenerator: value }),
  resetMainStore: () => {
    set({
      showAgentSidebar: false,
      showPdfViewer: false,
      activePdfID: '',
      selectedSearchSource: undefined,
      selectedModel: 'gpt-4o',
      generateImage: false,
      useImageGenerator: false,
      share: {
        shareModalOpen: false,
        isShareMode: false,
        shareLink: '',
      },
    });
  },
  selectedPlatform: 'bebot',
  setSelectedPlatform: (value: 'bebot' | 'salina' | 'kurii') =>
    set({ selectedPlatform: value }),
  openUploadVideoModal: false,
  setOpenUploadVideoModal: (value: boolean) =>
    set({ openUploadVideoModal: value }),
  isFileUploadLoading: false,
  setIsFileUploadLoading: (value: boolean) =>
    set({ isFileUploadLoading: value }),

  isCopyInProgress: false,
  setIsCopyInProgress: (value: boolean) => set({ isCopyInProgress: value }),

  hasFiles: false,
  setHasFiles: (value: boolean) => set({ hasFiles: value }),
  showActivitySidebar: true,
  setShowActivitySidebar: (value: boolean) =>
    set({ showActivitySidebar: value }),
  querySentence: [],
  setQuerySentence: (value: string[]) => set({ querySentence: value }),

  activePdfTab: 'pdf',
  setActivePdfTab: (value: 'pdf' | 'document') => set({ activePdfTab: value }),

  highlightedBlockId: null,
  setHighlightedBlockId: (id: number | null) => set({ highlightedBlockId: id }),

  isReferenceClicked: false,
  setIsReferenceClicked: (value: boolean) => set({ isReferenceClicked: value }),

  selectedModelObject: undefined,
  setSelectedModelObject: (value: ChatModel | undefined) =>
    set({ selectedModelObject: value }),

  activeIcon: [],
  setActiveIcon: (value) =>
    set((state) => {
      const currentActiveIcons = state.activeIcon;

      const filteredValue = value.filter(
        (icon) => !currentActiveIcons.includes(icon),
      );

      return { activeIcon: filteredValue };
    }),
  addActiveIcon: (value) =>
    set((state) => ({ activeIcon: [...state.activeIcon, value] })),
  resetActiveIcon: () => set({ activeIcon: [] }),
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
