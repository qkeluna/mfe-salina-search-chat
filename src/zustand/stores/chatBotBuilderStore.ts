import { create } from 'zustand';

export interface ChatBotBuilderState {
  isChatBotBuilderCreated: boolean;
  setChatBotBuilderCreated: (value: boolean) => void;

  isCreateClicked: boolean;
  setIsCreateClicked: (value: boolean) => void;
  isError: boolean;
  setIsError: (value: boolean) => void;
}

export const useChatBotBuilderStore = create<ChatBotBuilderState>((set) => ({
  isChatBotBuilderCreated: false,
  setChatBotBuilderCreated: (value) => {
    set({ isChatBotBuilderCreated: value });
    if (value) {
      localStorage.setItem('isChatBotBuilderCreated', 'true');
    }
  },

  isCreateClicked: false,
  setIsCreateClicked: (value) => set({ isCreateClicked: value }),
  isError: false,
  setIsError: (value) => set({ isError: value }),
}));
