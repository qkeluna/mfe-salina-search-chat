/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useEffect, useState } from 'react';
import AddAgentsModal from './AddAgentsModal';
import MakeWithAiAgents from './MakeWithAiAgents';
import SearchBar from './SearchBar';

interface Props {
  chatHistoryRefetch: () => void;
  chat: IChat;
}

/**
 * Renders the sidebar for making AI-related selections.
 * Handles chat history refetching and manages state for sorting and displaying agents.
 *
 * @param {Function} chatHistoryRefetch - Function to refetch chat history.
 * @param {IChat} chat - The  current chat object containing content and sources.
 */
const MakeWithAiSidebar = ({ chatHistoryRefetch, chat }: Props) => {
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [sort, setSort] = useState('');
  const { showMakeWithAiContent } = useMainStore(['showMakeWithAiContent']);

  const {
    botResponse,
    setCurrentTab,
    setBotResponse,
    isGenerateClicked,
    setMessages,
    setSources,
    isAgentsLoading,
  } = useMakeWithAiStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);

  useEffect(() => {
    // Effect to update messages when chat history data changes
    if (chat && isGenerateClicked && !botResponse.isTyping) {
      setBotResponse({ botJoinedTextResponse: '' });
      setMessages(chat.content);
      setSources(chat?.sources || []);
    }
  }, [chat, setMessages]);

  return (
    <div className={cn('pt-6', !showMakeWithAiContent && 'z-0 opacity-10')}>
      <div className="flex flex-col gap-4">
        <h1 className="font-semibold text-xl px-6">
          What do you want to make?
        </h1>

        <Tabs
          defaultValue="all"
          className="w-full flex flex-col gap-4"
          onValueChange={setCurrentTab}
        >
          <div className="flex items-center justify-between px-6">
            <TabsList className="bg-home-card">
              <TabsTrigger
                id="all-tab-makewithai"
                value="all"
                className="z-10 data-[state=inactive]:text-placeholder-main"
                disabled={isAgentsLoading}
              >
                All
              </TabsTrigger>
              <TabsTrigger
                id="favorites-tab-makewithai"
                value="favorites"
                className="data-[state=inactive]:text-placeholder-main"
                disabled={isAgentsLoading}
              >
                Favorites
              </TabsTrigger>
            </TabsList>
            {/* Just remove hidden in add agent button to show */}
            <Button
              icon={<Icon.Plus className="size-4" color="white" />}
              size="sm"
              className="h-9 hidden"
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <AddAgentsModal />,
                  modalClass: 'w-screen pt-4 px-6 pb-8 mx-[96px] my-[72px]',
                })
              }
            >
              Add Agent
            </Button>
          </div>

          <div className="flex items-center justify-center px-6">
            <div className="w-full">
              <SearchBar className="w-full" />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  id="dropdown-button-makewithai"
                  variant="ghost"
                  className="text-xs font-medium p-2 flex items-center gap-1 ml-2 hover:bg-hover-main"
                  onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                  disabled={botResponse.isTyping}
                >
                  <Icon.SortIcon className="w-6 h-6 text-icon-main" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-auto" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    id="agent-name-asc-item-makewithai"
                    key="agent-name-asc"
                    textValue="agent-name-asc"
                    className={`cursor-pointer flex items-center gap-1 ${
                      sort === 'agent-name-asc' ? 'bg-slate-100' : ''
                    }`}
                    onClick={() => setSort('agent-name-asc')}
                  >
                    A - Z
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    id="agent-name-desc-item-makewithai"
                    key="agent-name-desc"
                    textValue="agent-name-desc"
                    className={`cursor-pointer flex items-center gap-1 ${
                      sort === 'agent-name-desc' ? 'bg-slate-100' : ''
                    }`}
                    onClick={() => setSort('agent-name-desc')}
                  >
                    Z - A
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <TabsContent
            value="all"
            className="h-[calc(100vh-225px)] scrollbar px-6 pb-6"
          >
            <MakeWithAiAgents
              sort={sort}
              chatHistoryRefetch={chatHistoryRefetch}
            />
          </TabsContent>
          <TabsContent
            value="favorites"
            className=" h-[calc(100vh-220px)] scrollbar px-6 pb-6"
          >
            <MakeWithAiAgents
              sort={sort}
              chatHistoryRefetch={chatHistoryRefetch}
              isFavorite
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MakeWithAiSidebar;
