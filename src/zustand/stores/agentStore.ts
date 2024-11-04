import {
  IAgent,
  IAgentsFilter,
  IAgentsSort,
} from '@/lib/typings/IAgentHomepage';
import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface AgentStoreState {
  currentChatThread: string;
  setCurrentChatThread: (value: string) => void;
}

export interface AgentListStoreState {
  agentList: IAgent[];
  setAgentList: (value: IAgent[]) => void;
  searchAgent: string | undefined;
  setSearchAgent: (value: string) => void;
  filter: IAgentsFilter;
  setFilter: (value: IAgentsFilter) => void;
  sort: IAgentsSort;
  setSort: (value: IAgentsSort) => void;

  sortLabel: string;
  setSortLabel: (value: string) => void;

  selectedSortLabel: string | null;
  isTopSort: boolean;
  setSelectedSortLabel: (label: string | null) => void;
  setIsTopSort: (isTopSort: boolean) => void;

  openModal: boolean;
  setOpenModal: (openModal: boolean) => void;
  selectedAgent?: IAgent;
  setSelectedAgent: (value?: IAgent) => void;
  currentChatroomId: string;
  setCurrentChatroomId: (currentChatroomId: string) => void;

  botName: string;
  setBotName: (value: string) => void;
  threadId: string;
  setThreadId: (threadId: string) => void;
  currentThreadId: string;
  setCurrentThreadId: (threadId: string) => void;

  agentId: string;
  setAgentId: (value: string) => void;
  agentUserId: string;
  setAgentUserId: (value: string) => void;
  isPublic: boolean | undefined;
  setIsPublic: (isPublic: boolean | undefined) => void;
  agentType: string | undefined;
  setAgentType: (value: string | undefined) => void;

  isAgentOpen: boolean;
  setIsAgentOpen: (isAgentOpen: boolean) => void;
  isCategoryClicked: boolean;
  setIsCategoryClicked: (value: boolean) => void;
  isShareLoading: boolean;
  setIsShareLoading: (value: boolean) => void;
}

export const agentListStore = create<AgentListStoreState>()((set) => ({
  agentList: [],
  setAgentList: (value: any) => set({ agentList: value }),
  filter: {
    agent_sort: 'top_all_time',
    agent_tags: undefined,
    tag_name: undefined,
  },
  setFilter: (value: IAgentsFilter) =>
    set(() => ({
      filter: value,
    })),
  sort: undefined,
  setSort: (value) => set({ sort: value }),
  searchAgent: undefined,
  setSearchAgent: (value) => set({ searchAgent: value }),

  sortLabel: '',
  setSortLabel: (value: string) => set({ sortLabel: value }),

  selectedSortLabel: null,
  isTopSort: false,
  setSelectedSortLabel: (label) => set({ selectedSortLabel: label }),
  setIsTopSort: (isTopSort) => set({ isTopSort }),

  openModal: false,
  setOpenModal: (openModal) => set({ openModal }),
  selectedAgent: undefined,
  setSelectedAgent: (value?: IAgent) => set({ selectedAgent: value }),
  currentChatroomId: '',
  setCurrentChatroomId: (value: string) => set({ currentChatroomId: value }),

  botName: '',
  setBotName: (value: string) => set({ botName: value }),

  threadId: '',
  setThreadId: (value: string) => set({ threadId: value }),
  currentThreadId: '',
  setCurrentThreadId: (value: string) => set({ currentThreadId: value }),

  agentId: '',
  setAgentId: (value: string) => set({ agentId: value }),
  agentUserId: '',
  setAgentUserId: (value: string) => set({ agentUserId: value }),
  isPublic: undefined,
  setIsPublic: (isPublic) => set({ isPublic }),
  agentType: undefined,
  setAgentType: (value: string | undefined) => set({ agentType: value }),

  isAgentOpen: true,
  setIsAgentOpen: (isAgentOpen) => set({ isAgentOpen }),
  isCategoryClicked: false,
  setIsCategoryClicked: (value: boolean) => set({ isCategoryClicked: value }),
  isShareLoading: false,
  setIsShareLoading: (value: boolean) => set({ isShareLoading: value }),
}));

export const agentStore = create<AgentStoreState>()((set) => ({
  currentChatThread: '',
  setCurrentChatThread: (value: string) => set({ currentChatThread: value }),
}));

export const useAgentStore = createStoreWithSelectors(agentStore);

export const useAgentListStore = createStoreWithSelectors(agentListStore);
