import { IAgent } from '@/lib/typings/IAgentHomepage';
import { create } from 'zustand';

export interface Agent {
  key: string;
  value: string;
  label: string;
  description: string;
  category?: string;
}

type ActiveTab = 'results' | 'history';

type SourceType = {
  page_number: number;
  source: string;
};

type BotResponseType = {
  botJoinedTextResponse: string;
  isTyping: boolean;
  isDone: boolean;
  isFetching: boolean;
  suggestedReply: string[];
  hasSuggestedReply: boolean;
  canStopGenerate: boolean;
};

type MakeWithAiStoreType = {
  botResponse: BotResponseType;
  setBotResponse: (response: Partial<BotResponseType>) => void;
  agentName: string;
  setAgentname: (value: string) => void;
  mode: string;
  setMode: (value: string) => void;
  fileId: string | undefined;
  setFileId: (value: string | undefined) => void;
  chatRoomId?: string;
  setChatRoomId: (value?: string) => void;
  selectedAgent: IAgent;
  setSelectedAgent: (value: IAgent) => void;
  favoriteAgents: any[];
  setFavoriteAgents: (value: any) => void;
  messages: string;
  setMessages: (value: string) => void;
  isCardClicked: boolean;
  setIsCardClicked: (value: boolean) => void;
  content: string;
  setContent: (value: string) => void;
  isGenerateClicked: boolean;
  setIsGenerateClicked: (value: boolean) => void;
  isEditClicked: boolean;
  setIsEditClicked: (value: boolean) => void;
  isUnfavorited: boolean;
  setIsUnfavorited: (value: boolean) => void;
  currentTab: string;
  setCurrentTab: (value: string) => void;
  sources: SourceType[];
  setSources: (value: SourceType[]) => void;
  activeTab: ActiveTab;
  setActiveTab: (value: ActiveTab) => void;
  isAgentsLoading: boolean;
  setIsAgentsLoading: (value: boolean) => void;
};

const botResponseInitialValue = {
  botJoinedTextResponse: '',
  isTyping: false,
  isDone: true,
  hasSuggestedReply: true,
  suggestedReply: [],
  isFetching: false,
  canStopGenerate: false,
};

export const useMakeWithAiStore = create<MakeWithAiStoreType>((set) => {
  const storedFavoriteAgentsString = localStorage.getItem('favoriteAgents');
  const storedFavoriteAgents = storedFavoriteAgentsString
    ? JSON.parse(storedFavoriteAgentsString)
    : [];

  const initialChatRoomId = sessionStorage.getItem('chatRoomId');

  return {
    chatRoomId: initialChatRoomId || undefined,
    setChatRoomId: (value?: string) => {
      set({ chatRoomId: value });
      sessionStorage.setItem('chatRoomId', value || '');
    },
    botResponse: botResponseInitialValue,
    setBotResponse: (response) =>
      set((state) => ({
        ...state,
        botResponse: { ...state.botResponse, ...response },
      })),
    agentName: '',
    setAgentname: (value: string) => set({ agentName: value }),
    mode: '',
    setMode: (value: string) => set({ mode: value }),
    fileId: undefined,
    setFileId: (value: string | undefined) => set({ fileId: value }),
    selectedAgent: {} as IAgent,
    setSelectedAgent: (value: IAgent) => set({ selectedAgent: value }),
    favoriteAgents: storedFavoriteAgents,
    setFavoriteAgents: (agent) =>
      set((state) => {
        const isFavorite = state.favoriteAgents.find(
          (fav: Agent) => fav.key === agent.key,
        );
        const updatedFavoriteAgents = isFavorite
          ? state.favoriteAgents.filter((fav: Agent) => fav.key !== agent.key)
          : [...state.favoriteAgents, agent];

        localStorage.setItem(
          'favoriteAgents',
          JSON.stringify(updatedFavoriteAgents),
        );

        return { favoriteAgents: updatedFavoriteAgents };
      }),
    messages: '',
    setMessages: (value: string) => set({ messages: value }),
    isCardClicked: false,
    setIsCardClicked: (value: boolean) => set({ isCardClicked: value }),
    content: '',
    setContent: (value: string) => set({ content: value }),
    isGenerateClicked: false,
    setIsGenerateClicked: (value: boolean) => set({ isGenerateClicked: value }),
    isEditClicked: false,
    setIsEditClicked: (value: boolean) => set({ isEditClicked: value }),
    isUnfavorited: false,
    setIsUnfavorited: (value: boolean) => set({ isUnfavorited: value }),
    currentTab: '',
    setCurrentTab: (value: string) => set({ currentTab: value }),
    sources: [],
    setSources: (value: SourceType[]) => set({ sources: value }),
    activeTab: 'results',
    setActiveTab: (value: ActiveTab) => set({ activeTab: value }),
    isAgentsLoading: false,
    setIsAgentsLoading: (value: boolean) => set({ isAgentsLoading: value }),
  };
});
