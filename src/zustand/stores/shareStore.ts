import { create } from 'zustand';

export interface ShareStoreState {
  previousButton: string;
  setPreviousButton: (value: string) => void;
  isWaitingContinueChat: boolean;
  setIsWaitingContinueChat: (value: boolean) => void;
  isNewChatClicked: boolean;
  setIsNewChatClicked: (value: boolean) => void;
  isNewChatInAgentClicked: boolean;
  setIsNewChatInAgentClicked: (value: boolean) => void;
}

export const shareStore = create<ShareStoreState>()((set) => ({
  previousButton: '',
  setPreviousButton: (value: string) => set({ previousButton: value }),
  isWaitingContinueChat: false,
  setIsWaitingContinueChat: (value: boolean) =>
    set({ isWaitingContinueChat: value }),
  isNewChatClicked: false,
  setIsNewChatClicked: (value: boolean) => set({ isNewChatClicked: value }),
  isNewChatInAgentClicked: false,
  setIsNewChatInAgentClicked: (value: boolean) =>
    set({ isNewChatInAgentClicked: value }),
}));
