/* eslint-disable import/no-cycle */
import {
  chatInitialValues,
  initialChatPayloads,
} from '@/lib/static/defaultValues';
import { Chat, ChatPayloads } from '@/lib/typings/IAgentChatThread';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

interface DefaultQueryProps {
  query: string;
  chat_room_id: string;
  isGenerateImage: boolean;
  aiSearch: boolean;
}

interface SelectedSourcesProps {
  content: string;
  source: string;
  links: string;
  title: string;
  website_name: string;
}

export interface ChatStore {
  payloads: ChatPayloads;
  setPayloads: (payloads: ChatPayloads) => void;
  agentDetails: IAgent | undefined;
  setAgentDetails: (agentDetails: IAgent | undefined) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  chat: Chat;
  setChat: (chat: Chat) => void;
  isBotTyping: boolean;
  setIsBotTyping: (isLoading: boolean) => void;

  isDoneFetching: boolean;
  setIsDoneFetching: (isLoading: boolean) => void;
  uploadFileModalOpen: boolean;
  setUploadFileModalOpen: (value: boolean) => void;
  uploadVideoModalOpen: boolean;
  setUploadVideoModalOpen: (value: boolean) => void;
  addMyFilesModalOpen: boolean;
  setAddMyFilesModalOpen: (value: boolean) => void;

  messageId: string;
  setMessageId: (value: string) => void;
  isFileAttaching: boolean;
  setIsFileAttaching: (value: boolean) => void;
  isVideoAttaching: boolean;
  setIsVideoAttaching: (value: boolean) => void;

  buboyResponse: string;
  setBuboyResponse: (value: string) => void;

  defaultQuery: DefaultQueryProps;
  setDefaultQuery: (value: Partial<DefaultQueryProps>) => void;

  isUploadingFile: boolean;
  setIsUploadingFile: (value: boolean) => void;

  isError: boolean;
  setIsError: (value: boolean) => void;
  hasUserClosedWorknoteSidebar: boolean;
  setHasUserClosedWorknoteSidebar: (value: boolean) => void;

  agentQuery: DefaultQueryProps;
  setAgentQuery: (value: Partial<DefaultQueryProps>) => void;

  isImageExpired: boolean;
  setIsImageExpired: (value: boolean) => void;

  isSharing: boolean;
  setIsSharing: (value: boolean) => void;

  isInModal: boolean;
  setIsInModal: (value: boolean) => void;

  isDoneGeneratingActivity: boolean;
  setIsDoneGeneratingActivity: (value: boolean) => void;

  fileUploadError: string;
  setFileUploadError: (value: string) => void;

  openRedirectModal: boolean;
  setOpenRedirectModal: (value: boolean) => void;

  updatingChatId: string | null;
  setUpdatingChatId: (value: string | null) => void;

  // Activity Card States

  activityHeaderTitle: string;
  setActivityHeader: (value: string) => void;

  activityProgress: number;
  setActivityProgress: (value: number) => void;

  activityDuration: string;
  setActivityDuration: (value: string) => void;

  isMessageBarFocused: boolean;
  setIsMessageBarFocused: (value: boolean) => void;

  selectedSources: SelectedSourcesProps[];
  setSelectedSources: (value: SelectedSourcesProps[]) => void;

  selectedText: string;
  setSelectedText: (value: string) => void;
}

const chatStore = create<ChatStore>()((set) => {
  return {
    payloads: initialChatPayloads,
    setPayloads: (payloads: ChatPayloads) => set({ payloads }),
    agentDetails: undefined,
    setAgentDetails: (agentDetails: IAgent | undefined) =>
      set({ agentDetails }),
    isLoading: false,
    setIsLoading: (isLoading: boolean) => set({ isLoading }),
    chat: chatInitialValues,
    setChat: (chat: Chat) => set({ chat }),
    isBotTyping: false,
    setIsBotTyping: (value: boolean) => set({ isBotTyping: value }),

    isDoneFetching: true,
    setIsDoneFetching: (value: boolean) => set({ isDoneFetching: value }),
    uploadFileModalOpen: false,
    setUploadFileModalOpen: (value: boolean) =>
      set({ uploadFileModalOpen: value }),
    uploadVideoModalOpen: false,
    setUploadVideoModalOpen: (value: boolean) =>
      set({ uploadVideoModalOpen: value }),
    addMyFilesModalOpen: false,
    setAddMyFilesModalOpen: (value: boolean) =>
      set({ addMyFilesModalOpen: value }),

    messageId: '',
    setMessageId: (value: string) => set({ messageId: value }),
    isFileAttaching: false,
    setIsFileAttaching: (value: boolean) => set({ isFileAttaching: value }),
    isVideoAttaching: false,
    setIsVideoAttaching: (value: boolean) => set({ isVideoAttaching: value }),

    buboyResponse: '',
    setBuboyResponse: (value: string) => set({ buboyResponse: value }),

    defaultQuery: {
      query: '',
      chat_room_id: '',
      isGenerateImage: false,
      aiSearch: false,
    },

    setDefaultQuery: (response) =>
      set((state) => ({
        defaultQuery: { ...state.defaultQuery, ...response },
      })),

    isUploadingFile: false,
    setIsUploadingFile: (value) => set({ isUploadingFile: value }),

    isError: false,
    setIsError: (value) => set({ isError: value }),

    hasUserClosedWorknoteSidebar: false,
    setHasUserClosedWorknoteSidebar: (value) =>
      set({ hasUserClosedWorknoteSidebar: value }),

    agentQuery: {
      query: '',
      chat_room_id: '',
      isGenerateImage: false,
      aiSearch: false,
    },

    setAgentQuery: (response) =>
      set((state) => ({
        agentQuery: { ...state.agentQuery, ...response },
      })),

    isImageExpired: false,
    setIsImageExpired: (isImageExpired: boolean) => set({ isImageExpired }),

    isSharing: false,
    setIsSharing: (isSharing: boolean) => set({ isSharing }),

    isInModal: false,
    setIsInModal: (isInModal: boolean) => set({ isInModal }),

    isDoneGeneratingActivity: false,
    setIsDoneGeneratingActivity: (value: boolean) =>
      set({ isDoneGeneratingActivity: value }),

    fileUploadError: '',
    setFileUploadError: (value: string) => set({ fileUploadError: value }),

    openRedirectModal: false,
    setOpenRedirectModal: (value: boolean) => set({ openRedirectModal: value }),

    updatingChatId: null,
    setUpdatingChatId: (value: string | null) => set({ updatingChatId: value }),

    activityHeaderTitle: '',
    setActivityHeader: (value: string) => set({ activityHeaderTitle: value }),

    activityProgress: 0,
    setActivityProgress: (value: number) => set({ activityProgress: value }),

    activityDuration: '0.00',
    setActivityDuration: (value: string) => set({ activityDuration: value }),

    isMessageBarFocused: false,
    setIsMessageBarFocused: (value: boolean) =>
      set({ isMessageBarFocused: value }),

    selectedSources: [],
    setSelectedSources: (value: SelectedSourcesProps[]) =>
      set({ selectedSources: value }),

    selectedText: '',
    setSelectedText: (value: string) => set({ selectedText: value }),
  };
});

export const useChatStore = createStoreWithSelectors(chatStore);
