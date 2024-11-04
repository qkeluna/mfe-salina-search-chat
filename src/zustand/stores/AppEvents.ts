/* eslint-disable import/no-cycle */
import { create } from 'zustand';
import { deleteChat } from '../actions/deleteConvo';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface IChat {
  chat: string[];
  type: string;
  suggestedReplies?: string[];
  feedback?: null | boolean;
  chat_id?: string;
}

export interface NewChatType {
  chat: string;
  type: string;
  suggestedReplies: string[];
  feedback: boolean;
  chat_id: string;
}

interface Set {
  convo: IChat[];
  isProcessDone: boolean;
  isBotDone: boolean;
  suggestedReply: boolean;
  setIsProcessDone: (isDone: boolean) => void;
  setIsBotDone: (isBotDone: boolean) => void;
  addConvo: (chat: IChat) => void;
  reset: () => void;
  setSuggestedReply: (suggestedReply: boolean) => void;
  deleteChat: (id: string) => void;

  videoProcessingPercentage: number;
  setVideoProcessingPercentage: (percentage: number) => void;
  // newChat: NewChatType;
  // setNewChat: (chat: Partial<NewChatType>) => void;
}

const initialStateforReset = {
  isProcessDone: false,
  isBotDone: true,
  convo: [],
};

export const appEventsStore = create<Set>((set, get) => ({
  ...initialStateforReset,
  suggestedReply: true,
  deleteChat: (id: string) => deleteChat(id, set, get),
  setSuggestedReply: (suggestedReply: boolean) =>
    set(() => ({ suggestedReply })),
  setIsBotDone: (isBotDone: boolean) => set(() => ({ isBotDone })),
  setIsProcessDone: (isDone: boolean) => set(() => ({ isProcessDone: isDone })),
  addConvo: (chat: IChat) =>
    set((state) => ({ convo: [...state.convo, chat] })),
  reset: () => set(initialStateforReset),

  videoProcessingPercentage: 0,
  setVideoProcessingPercentage: (percentage: number) =>
    set({ videoProcessingPercentage: percentage }),
}));

export const useAppEvents = createStoreWithSelectors(appEventsStore);
