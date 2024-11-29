import { agentInitialValue } from '@/lib/constants';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { create } from 'zustand';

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

  currentAgent: IAgent;
  setCurrentAgent: (value: IAgent) => void;
  reset: () => void;

  // timeline
  timers: number[];
  setTimers: (timers: number[]) => void;
  updateTimer: (index: number, value: number) => void;
  resetTimers: () => void;
}

export const useChatroomStore = create<ChatroomStoreState>()((set) => {
  const initialCurrentRoomId = sessionStorage.getItem('currentRoomId');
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
  };
});
