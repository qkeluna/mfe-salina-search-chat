import { create } from 'zustand';

type ChatBotResponseType = {
  chatJoinedTextResponse: string;
  isTyping: boolean;
  isDone: boolean;
  isFetching: boolean;
  suggestedReply: string[];
  hasSuggestedReply: boolean;
  canStopGenerate: boolean;
};

type ChatBotFileProps = {
  fileId?: string;
  refetch?: () => void;
  isInAgents?: boolean;
  chatThreadId?: string;
  multipleFiles?: string[][];
  currentFileId?: string;
  isSummarizing?: boolean;
  isDoneUpload?: boolean;
};

type ChatBotResponseStoreType = {
  botResponse: ChatBotResponseType;
  setBotResponse: (response: Partial<ChatBotResponseType>) => void;

  setBotResponseForEmbed: (response: Partial<ChatBotResponseType>) => void;

  userMessage: string;
  setUserMessage: (response: string) => void;

  reset: () => void;

  chatBotFile: ChatBotFileProps;
  setChatBotFile: (response: ChatBotFileProps) => void;

  isRefetch: boolean;
  setIsRefetch: (response: boolean) => void;
  isFileUploading: boolean;
  setIsFileUploading: (response: boolean) => void;
};

const chatBotResponseInitialValue = {
  chatJoinedTextResponse: '',
  isTyping: false,
  isDone: true,
  hasSuggestedReply: true,
  suggestedReply: [],
  isFetching: false,
  canStopGenerate: false,
};

export const useChatBotResponseStore = create<ChatBotResponseStoreType>(
  (set) => ({
    botResponse: chatBotResponseInitialValue,
    // websocket
    // setBotResponse: (response: Partial<ChatBotResponseType>) =>
    //   set((state) => ({
    //     ...state,
    //     botResponse: {
    //       ...state.botResponse,
    //       ...response,
    //       chatJoinedTextResponse:
    //         state.botResponse.chatJoinedTextResponse +
    //         (response.chatJoinedTextResponse || ''),
    //     },
    //   })),

    setBotResponse: (response) =>
      set((state) => ({
        ...state,
        botResponse: { ...state.botResponse, ...response },
      })),

    setBotResponseForEmbed: (response) =>
      set((state) => ({
        ...state,
        botResponse: { ...state.botResponse, ...response },
      })),

    reset: () => set({ botResponse: chatBotResponseInitialValue }),

    chatBotFile: {
      fileId: '',
      refetch: () => {},
      isInAgents: false,
      chatThreadId: '',
      multipleFiles: [],
      currentFileId: '',
      isSummarizing: false,
      isDoneUpload: false,
    },
    setChatBotFile: (response) => set({ chatBotFile: response }),

    userMessage: '',
    setUserMessage: (message) => set({ userMessage: message }),

    isRefetch: false,
    setIsRefetch: (response) => set({ isRefetch: response }),
    isFileUploading: false,
    setIsFileUploading: (response) => set({ isFileUploading: response }),
  }),
);
