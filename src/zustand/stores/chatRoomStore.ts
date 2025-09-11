import { agentInitialValue } from '@/lib/constants';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import {
  ChatModel,
  IQueryParams,
  IReferenceClickPayload,
} from '@/lib/typings/IBebotChatroom';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const defaultReferenceClick: IReferenceClickPayload = {
  chat_room_id: '',
  file_details: {
    file_id: '',
    file_name: '',
    file_url: '',
  },
  page: '',
  query_sentence: [],
};

const defaultQueryParams: IQueryParams = {
  chat_room_id: '',
  query: '',
  mode: '',
  source: '',
};

export interface ChatroomStoreState {
  currentChatId: string;
  setCurrentChatId: (value: string) => void;
  currentRoomId?: string;
  setCurrentRoomId: (value?: string) => void;
  isSuggestReply: boolean;
  setIsSuggestReply: (value: boolean) => void;
  selectedAgent?: string;
  setSelectedAgent: (value?: string) => void;
  selectedChatIds: Array<string>;
  setSelectedChatIds: (value: Array<string>) => void;
  query: string | undefined;
  setQuery: (value: string) => void;
  clearQuery: () => void;

  currentAgent: IAgent;
  setCurrentAgent: (value: IAgent) => void;
  reset: () => void;

  // timeline
  timers: number[];
  setTimers: (timers: number[]) => void;
  updateTimer: (index: number, value: number) => void;
  resetTimers: () => void;

  // reference click
  referenceClick: IReferenceClickPayload;
  setReferenceClick: (value: IReferenceClickPayload) => void;
  clearReferenceClick: () => void;

  queryParams: IQueryParams;
  setQueryParams: (value: IQueryParams) => void;
  clearQueryParams: () => void;

  isSlowProcessDone: boolean;
  setIsSlowProcessDone: (value: boolean) => void;

  chatModels: ChatModel[];
  setChatModels: (value: ChatModel[]) => void;

  // message pair highlighting
  highlightedMessagePairIndex: number | null;
  setHighlightedMessagePairIndex: (index: number | null) => void;

  totalMessagePairs: number;
  setTotalMessagePairs: (value: number) => void;

  fromShareChat: boolean;
  setFromShareChat: (value: boolean) => void;
}

export const useChatroomStore = create<ChatroomStoreState>()(
  persist(
    (set) => {
      const initialCurrentRoomId = sessionStorage.getItem('currentRoomId');
      const initialQuery = sessionStorage.getItem('query');
      return {
        currentRoomId: initialCurrentRoomId || undefined,
        setCurrentRoomId: (value?: string) => {
          set({ currentRoomId: value });
          sessionStorage.setItem('currentRoomId', value || '');
        },
        isSuggestReply: true,
        setIsSuggestReply: (value: boolean) => set({ isSuggestReply: value }),
        selectedAgent: undefined,
        setSelectedAgent: (value?: string) => set({ selectedAgent: value }),
        currentChatId: '',
        setCurrentChatId: (value: string) => set({ currentChatId: value }),
        selectedChatIds: [],
        setSelectedChatIds: (value: Array<string>) =>
          set({ selectedChatIds: value }),
        query: initialQuery || undefined,
        setQuery: (value: string) => {
          set({ query: value });
          sessionStorage.setItem('query', value);
        },
        clearQuery: () => {
          set({ query: undefined });
          sessionStorage.removeItem('query');
        },

        currentAgent: agentInitialValue,
        setCurrentAgent: (value: IAgent) => set({ currentAgent: value }),
        reset: () => {
          set({
            currentChatId: '',
            selectedChatIds: [],
            currentRoomId: '',
            isSuggestReply: true,
            selectedAgent: undefined,
          });
        },

        // timeline
        timers: [],
        setTimers: (timers: number[]) => set({ timers }),
        updateTimer: (index: number, value: number) =>
          set((state) => {
            const newTimers = [...state.timers];
            newTimers[index] = value;
            return { timers: newTimers };
          }),
        resetTimers: () => set({ timers: [] }),

        // reference click
        referenceClick: defaultReferenceClick,
        setReferenceClick: (response: IReferenceClickPayload) =>
          set((state) => ({
            ...state,
            referenceClick: { ...state.referenceClick, ...response },
          })),
        clearReferenceClick: () =>
          set({ referenceClick: defaultReferenceClick }),

        queryParams: defaultQueryParams,
        setQueryParams: (response: IQueryParams) =>
          set((state) => ({
            ...state,
            queryParams: { ...state.queryParams, ...response },
          })),
        clearQueryParams: () => set({ queryParams: defaultQueryParams }),

        isSlowProcessDone: false,
        setIsSlowProcessDone: (value: boolean) =>
          set({ isSlowProcessDone: value }),

        chatModels: [],
        setChatModels: (value: ChatModel[]) => set({ chatModels: value }),

        // message pair highlighting
        highlightedMessagePairIndex: null,
        setHighlightedMessagePairIndex: (index: number | null) =>
          set({ highlightedMessagePairIndex: index }),

        totalMessagePairs: 0,
        setTotalMessagePairs: (value: number) =>
          set({ totalMessagePairs: value }),

        fromShareChat: true,
        setFromShareChat: (value: boolean) => set({ fromShareChat: value }),
      };
    },
    {
      name: 'salina-chatroom-reference',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        referenceClick: state.referenceClick,
      }),
    },
  ),
);
