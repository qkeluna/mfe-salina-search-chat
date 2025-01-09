import {
  IVidProcess,
  IProcessVid,
  IActionAccordion,
} from '@/lib/typings/IProcessedVid';
import { persist, createJSONStorage } from 'zustand/middleware';
import { create, StateCreator } from 'zustand';
import { IDBFactory } from '@/zustand/IndexedDBSetter';
import { processed, toProcess } from '@/lib/static/defaultValues';
import { IchatHistorySchema } from '@/lib/typings/ISalinaChatHistory';

interface Set {
  processed: IProcessVid;
  vidToProcess: IVidProcess;
  actionAccordion: IActionAccordion[];
  addVid: (vidToProcess: IVidProcess) => void;
  addProcess: (fileInfo: IProcessVid) => void;
  resetChatWithVideo: () => void;
  addActionAccordion: (action: IActionAccordion) => void;
  chatWithVideoHistory: IchatHistorySchema[];
  setchatWithVideoHistory: (response: IchatHistorySchema[]) => void;

  refetchChatHistory: () => void;
  setRefetchChatHistory: (response: any) => void;

  videoProcessId: string;
  setVideoProcessId: (response: string) => void;
}

const initialStateforReset = {
  vidToProcess: toProcess,
  processed,
  actionAccordion: [],
};

const middleWare: StateCreator<Set, []> = (set) => ({
  ...initialStateforReset,
  addVid: (vidToProcess: IVidProcess) =>
    set(() => ({
      vidToProcess,
    })),
  addActionAccordion: (action: IActionAccordion) =>
    set((state) => ({ actionAccordion: [...state.actionAccordion, action] })),
  addProcess: (fileInfo: IProcessVid) => set(() => ({ processed: fileInfo })),

  resetChatWithVideo: () => set(initialStateforReset),

  chatWithVideoHistory: [],
  setchatWithVideoHistory: (response) =>
    set({ chatWithVideoHistory: response }),

  refetchChatHistory: () => {},
  setRefetchChatHistory: (response) => set({ refetchChatHistory: response }),

  videoProcessId: '',
  setVideoProcessId: (response) => set({ videoProcessId: response }),
});

export const useChatWithVideo = create<Set>()(
  persist(middleWare, {
    name: 'chat-with-video',
    storage: createJSONStorage(() => IDBFactory),

    partialize: (state) =>
      Object.fromEntries(
        Object.entries(state).filter(
          ([key]) => !['chatWithVideoHistory', 'videoProcessId'].includes(key),
        ),
      ),
  }),
);
