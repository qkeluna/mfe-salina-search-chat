/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable import/no-named-as-default */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import { Button, Input } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useFolderService } from '@/dataServices/bebot/folder';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import useChatHooks from '@/hooks/useChatHooks';
import useMediaQuery from '@/hooks/useMediaQuery';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { ISelectAgentRequestPayload } from '@/lib/typings/IBebotChatHistory';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { modalConfigInitial, useMainStore } from '@/zustand/stores/mainStore';
import { Icon as Iconify } from '@iconify/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpWideNarrow, PlusIcon, SearchIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
import { useQueryClient } from 'react-query';
import { useLocation } from 'react-router-dom';
import AgentPill from '../Agents/AgentPill';
import CreateAgentModalContent from '../Agents/CreateAgentModalContent';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import SubHeading from '../Typography/SubHeading';
import { TooltipWrapper } from '../Wrappers';

interface Props {
  platform?: string;
  width?: string;
  parentClassname?: string;
  asideClassname?: string;
}

const AgentSidebar = ({
  platform,
  width,
  parentClassname,
  asideClassname,
}: Props) => {
  const queryClient = useQueryClient();
  const { getAgents } = userAgentService();
  const { getInfiniteFolders, getFolders } = useFolderService();

  const { setCurrentAgent } = useChatroomStore();

  const { searchAgent, setSearchAgent } = useAgentListStore([
    'searchAgent',
    'setSearchAgent',
  ]);
  const { user } = useAuthStore();
  const {
    setShowAgentSidebar,
    setModalConfig,
    setShowActivitySidebar,
    setActiveIcon,
    activeIcon,
  } = useMainStore([
    'showAgentSidebar',
    'setShowAgentSidebar',
    'setModalConfig',
    'setShowActivitySidebar',
    'setActiveIcon',
    'activeIcon',
  ]);

  const { chat, setChat, payloads } = useChatStore([
    'chat',
    'setChat',
    'payloads',
  ]);
  const { handleUpdateSelectedAgent, handleSelectAgents } = useChatHooks();

  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [sort, setSort] = useState('date-created-desc');
  const [toggleFolder, setToggleFolder] = useState<IFolder>();
  const [folderId, setFolderId] = useState('');
  const [search, setSearch] = useState('');
  const [showLess, setShowLess] = useState(false);

  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const isInChat = pathname.includes('chat');

  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const {
    data: getAllFolders,
    isLoading: isFoldersLoading,
    isRefetching: isRefetchingFolders,
    fetchNextPage: fetchNextPageFolders,
    hasNextPage: hasNextPageFolders,
    isFetchingNextPage,
  } = getInfiniteFolders(
    {
      folder_type: 'agent',
      limit: 15,
      page: 1,
      sort: 'date-created-desc',
    },
    true,
  );

  const folderData = useMemo(() => {
    if (getAllFolders) {
      const data = getAllFolders.pages.flatMap((queryPage) => queryPage.data);

      return data?.sort((a, b) => {
        const date1 = new Date(a.date_updated!).getTime();
        const date2 = new Date(b.date_updated!).getTime();

        return date2 - date1;
      });
    }
    return [];
  }, [getAllFolders]);

  const getNextFolderNumber = useMemo(() => {
    const total = getAllFolders?.pages[0].metadata.total;
    const currentCount = folderData.length;
    const perPage = getAllFolders?.pages[0].metadata.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount > perPage) return perPage;

    return total - currentCount;
  }, [getAllFolders]);

  const handleNextPage = () => {
    if (hasNextPageFolders) {
      fetchNextPageFolders();
    }
  };

  const { data: foldersData, isLoading: isFolderLoading } = getFolders(
    {
      _id: folderId,
      limit: 20,
      folder_type: 'agent',
    },
    !!folderId,
  );

  const { data: agentsData, isLoading: isAgentsLoading } = getAgents({
    initialPayload: {
      my_agents: true,
      limit: 100,
      agent_name: searchAgent,
      sort,
      user_id: user?._id,
      agent_type: 'chat_bot',
    },
  });

  const { data: agentData } = getAgents({
    initialPayload: {
      my_agents: true,
      limit: 100,
      sort,
      user_id: user?._id,
      agent_type: 'chat_bot',
      folder_id: folderId || foldersData?.data[0]._id,
    },
  });

  const agentsDataMemo = useMemo(() => {
    if (agentsData) {
      return agentsData.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agentsData]);

  const agentDataMemo = useMemo(() => {
    if (agentData) {
      return agentData.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agentData]);

  const instructBotAgents = useMemo(() => {
    const filteredAgents = agentsDataMemo.filter((agent) =>
      agent.agent_type.includes('instruct'),
    );
    return filteredAgents;
  }, [agentsDataMemo]);

  const chatBotAgents = useMemo(() => {
    const filteredAgents = agentsDataMemo.filter((agent) =>
      agent.agent_type.includes('chat'),
    );
    return filteredAgents;
  }, [agentsDataMemo]);

  const handleClickAgent = (agent: IAgent) => {
    const payload: ISelectAgentRequestPayload = {
      chat_room_id: payloads.chatRoomId!,
      agent_name: agent.agent_name,
      chat_id: chat.latestChat?._id,
    };

    const onSuccess = () => {
      if (chat.refetch) chat.refetch();
      setChat({ ...chat, instructChatActive: false });
      queryClient.invalidateQueries(['chat_history']);
    };

    setChat({ ...chat, activeBot: agent });

    switch (agent.agent_type) {
      case 'chat_bot':
        handleUpdateSelectedAgent(payload, onSuccess);

        break;
      case 'instruct_bot':
        handleSelectAgents(agent);
        break;

      default:
        break;
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      setSearchAgent(search);
    }, 500);
    return () => clearTimeout(debounce);
  }, [search]);

  return (
    <AnimatePresence mode="popLayout">
      {activeIcon.includes('agents') && (
        <motion.div
          className={cn(
            'relative right-auto text-text-paragraph',
            width ? `w-[${width}]` : 'w-full',
            parentClassname,
            (isPortrait || !isDesktopView) && 'absolute right-0 z-10',
          )}
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: '0%' }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{
            duration: 0.5,
            type: 'spring',
            ease: 'easeOut',
            delay: 0,
          }}
        >
          <aside
            className={cn(
              `z-40 ml-0 flex h-full flex-col gap-3 rounded-lg bg-background-main p-0 ${
                width
                  ? `min-w-[${width}] max-w-[${width}] w-[${width}]`
                  : 'w-full'
              }`,
              asideClassname,
            )}
          >
            <div className="flex w-full items-center justify-between px-3 pt-6">
              <div className="flex w-full items-center justify-between">
                <h3 className="text-xl font-semibold">Agents</h3>
                <FiX
                  className="cursor-pointer mr-2"
                  size={24}
                  onClick={() => {
                    setShowAgentSidebar(false);
                    setActiveIcon([]);

                    if (isInChat && !isInDocument) {
                      setShowActivitySidebar(true);
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex items-center justify-evenly gap-2 border-b border-stroke-card px-3 pb-3">
              {/* Search */}
              <div className="relative w-full">
                <Input
                  id="search-input-agentsidebar"
                  type="search"
                  placeholder="Search"
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-input-field !pl-10"
                />
                <div className="absolute left-2 top-1/2 -translate-y-1/2">
                  <SearchIcon className="w-5" color="#B9B9B9" />
                </div>
              </div>
              <div className="flex items-center">

              <TooltipWrapper side="bottom" content="New Agent">
                  <Button
                    id="add-agent-button-sidebar"
                    variant="ghost"
                    className="flex items-center gap-1 p-2 text-xs font-medium hover:bg-hover-main"
                    onClick={() =>
                      setModalConfig({
                        modalOpen: true,
                        modalChildren: <CreateAgentModalContent />,
                        modalClass: modalConfigInitial.modalClass,
                      })
                    }
                  >
                    <PlusIcon
                      width={20}
                      height={20}
                      className="text-icon-main"
                    />
                  </Button>
                </TooltipWrapper>

                {/* Sort button */}
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <TooltipWrapper side="bottom" content="Sort">
                      <Button
                        id="sort-agent-button-sidebar"
                        data-testid="sort-button"
                        variant="ghost"
                        className="flex items-center gap-1 p-2 text-xs font-medium hover:bg-hover-main"
                        onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                      >
                        {/* <Icon.SortIcon className="h-5 w-5 text-icon-main" /> */}
                        <ArrowUpWideNarrow className="size-5 text-icon-main" />
                      </Button>
                    </TooltipWrapper>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-auto" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="agent-name-asc-item-agentsidebar"
                        key="agent-name-asc"
                        textValue="agent-name-asc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'agent-name-asc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => setSort('agent-name-asc')}
                      >
                        A - Z
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="agent-name-desc-item-agentsidebar"
                        key="agent-name-desc"
                        textValue="agent-name-desc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'agent-name-desc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => setSort('agent-name-desc')}
                      >
                        Z - A
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="date-created-desc-item-agentsidebar"
                        key="date-created-desc"
                        textValue="date-created-desc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'date-created-desc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => setSort('date-created-desc')}
                      >
                        Latest
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="date-created-asc-item-agentsidebar"
                        key="date-created-asc"
                        textValue="date-created-asc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'date-created-asc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => setSort('date-created-asc')}
                      >
                        Oldest
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

              
              </div>
            </div>
            <div className="scrollbar overflow-x-hidden px-6">
              <div className="py-4">
                <p className="text-base font-medium">Folders</p>
                <div className="mb-4 mt-2 h-full gap-2">
                  {isFoldersLoading ||
                  (isRefetchingFolders && !isFetchingNextPage) ? (
                    <div className="grid w-full grid-cols-3 items-center justify-center gap-2">
                      {Array.from(
                        { length: getNextFolderNumber },
                        (_, index) => (
                          <Skeleton
                            key={`skeleton-${index}`}
                            className="h-8 w-full rounded-full"
                          />
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="w-full">
                      {folderData && folderData.length > 0 ? (
                        folderData
                          .slice(0, showLess ? folderData.length : 6)
                          .map((folder) => (
                            <div
                              key={`folder-${folder._id}`}
                              className="inline-flex items-start justify-start gap-2"
                            >
                              <div className="flex w-full flex-col items-start justify-start">
                                <Button
                                  id="toggle-folder-button-sidebar"
                                  variant="outline"
                                  key={folder._id}
                                  className="relative m-1 max-w-56 cursor-pointer truncate rounded-full border-none bg-home-card px-4 py-2 text-xs font-medium hover:bg-hover-icon hover:text-text-paragraph"
                                  onClick={() => {
                                    if (
                                      toggleFolder &&
                                      folder._id === toggleFolder._id
                                    ) {
                                      setToggleFolder(undefined);
                                    } else {
                                      setToggleFolder(folder);
                                      setFolderId(folder._id);
                                    }
                                  }}
                                >
                                  <div className="flex items-center justify-center gap-2">
                                    <span className="relative w-auto truncate">
                                      {folder.folder_name}
                                    </span>{' '}
                                    {toggleFolder &&
                                    toggleFolder._id === folder._id ? (
                                      <MdKeyboardArrowUp
                                        size={18}
                                        className="flex-shrink-0 text-xxs"
                                      />
                                    ) : (
                                      <MdKeyboardArrowDown
                                        size={18}
                                        className="flex-shrink-0 text-xxs"
                                      />
                                    )}
                                  </div>
                                </Button>

                                {toggleFolder &&
                                  toggleFolder._id === folder._id && (
                                    <div className="my-1 ml-1 inline-flex w-full items-start justify-start gap-2 rounded-md bg-single-folder p-2">
                                      {agentDataMemo.length > 0 &&
                                      !isFolderLoading ? (
                                        <div className="w-fit">
                                          {agentDataMemo.map((item, index) => (
                                            <AgentPill
                                              key={`folder-agent-${item._id} ${index}`}
                                              onClick={
                                                platform === 'buboy'
                                                  ? () => handleClickAgent(item)
                                                  : undefined
                                              }
                                              agent={item}
                                              inFolder
                                            />
                                          ))}
                                        </div>
                                      ) : isFolderLoading ? (
                                        <div className="flex h-full w-full items-center justify-center">
                                          <Iconify icon="svg-spinners:3-dots-fade" />
                                        </div>
                                      ) : (
                                        <div className="flex items-center justify-center text-xs text-placeholder-main">
                                          <span>No agents in this folder</span>
                                        </div>
                                      )}
                                    </div>
                                  )}
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="flex items-center justify-center text-xs text-placeholder-main">
                          <span>No folders created</span>
                        </div>
                      )}
                      {isFetchingNextPage && (
                        <div className="grid w-full grid-cols-3 items-center justify-center gap-2">
                          {Array.from(
                            {
                              length: Math.min(folderData.length || 6, 6),
                            },
                            (_, index) => (
                              <Skeleton
                                key={`skeleton-${index}`}
                                className="h-8 w-full rounded-full"
                              />
                            ),
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {folderData &&
                  folderData.length > 6 &&
                  !isRefetchingFolders && (
                    <p
                      className="cursor-pointer text-xs"
                      onClick={() => {
                        handleNextPage();
                        setShowLess(!showLess);
                      }}
                    >
                      <span className="flex items-center gap-1 text-xs text-text-heading hover:text-text-heading/80">
                        {showLess ? 'Show less' : 'Show more'}
                        {showLess ? (
                          <MdKeyboardArrowUp size={15} />
                        ) : (
                          <MdKeyboardArrowDown size={15} />
                        )}
                      </span>
                    </p>
                  )}
              </div>

              <div className="mt-4">
                <p className="text-base font-medium">Chat Agents</p>
                <div className="mb-4 mt-2 h-full">
                  {isAgentsLoading ? (
                    <div className="flex w-full items-center justify-center">
                      <AnimatedLoader className="text-text-paragraph" />
                    </div>
                  ) : (
                    <div className="flex w-full flex-wrap">
                      {chatBotAgents && chatBotAgents.length > 0 ? (
                        chatBotAgents.map((agent: IAgent) => (
                          <AgentPill
                            key={`agent-${agent._id}`}
                            onClick={
                              platform === 'buboy'
                                ? () => {
                                    setCurrentAgent(agent);
                                    handleClickAgent(agent);
                                  }
                                : undefined
                            }
                            agent={agent}
                          />
                        ))
                      ) : (
                        <div className="flex items-center justify-center text-xs text-gray-600">
                          <span>No agents created</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="hidden">
                <SubHeading
                  level={6}
                  className="cursor-pointer font-semibold text-[#0E1629]"
                >
                  Instruct Agents
                </SubHeading>
                <div className="mb-4 mt-2 h-full">
                  {isAgentsLoading ? (
                    <div className="flex w-full items-center justify-center">
                      <AnimatedLoader className="text-text-paragraph" />
                    </div>
                  ) : (
                    <div className="flex w-full flex-wrap">
                      {instructBotAgents && instructBotAgents.length > 0 ? (
                        instructBotAgents.map((agent: IAgent) => (
                          <AgentPill
                            key={`agent-${agent._id}`}
                            onClick={() => {
                              setShowAgentSidebar(false);
                              handleClickAgent(agent);
                            }}
                            agent={agent}
                            // setSelectedAgent={setSelectedAgent}
                          />
                        ))
                      ) : (
                        <div className="flex items-center justify-center text-xs text-gray-500">
                          <span>No agents created</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AgentSidebar;
