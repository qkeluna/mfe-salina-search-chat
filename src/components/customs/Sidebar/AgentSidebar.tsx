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
import { userAgentService } from '@/dataServices/buboy/userAgent';
import useChatHooks from '@/hooks/useChatHooks';
import useMediaQuery from '@/hooks/useMediaQuery';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { ISelectAgentRequestPayload } from '@/lib/typings/IBebotChatHistory';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { modalConfigInitial, useMainStore } from '@/zustand/stores/mainStore';
import { PlusIcon, SearchIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from 'react-query';
// import { useNavigate } from 'react-router-dom';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { Icon as Iconify } from '@iconify/react';
// import { useSendMessage } from '@/hooks/useSendMessage';
// import { useLocation, useSearchParams } from 'react-router-dom';
import Icon from '@/assets/icons/Icon';
import { Skeleton } from '@/components/ui/skeleton';
import { useFolderService } from '@/dataServices/bebot/folder';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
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
  // const navigate = useNavigate();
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
    showAgentSidebar,
    setShowAgentSidebar,
    setModalConfig,
    setShowActivitySidebar,
  } = useMainStore([
    'showAgentSidebar',
    'setShowAgentSidebar',
    'setModalConfig',
    'setShowActivitySidebar',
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
      folder_id: foldersData?.data[0]._id,
    },
  });

  // const { data: foldersData, isLoading: isFoldersLoading } = getFolders(
  //   {
  //     agent_name: searchAgent,
  //     limit: 100,
  //     sort,
  //     user_id: user?._id,
  //   },
  //   !!user,
  // );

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
      {showAgentSidebar && (
        <motion.div
          className={cn(
            'border-stroke-main border-l right-auto relative text-text-paragraph',
            width ? `w-[${width}]` : 'w-full',
            parentClassname,
            (isPortrait || !isDesktopView) && 'absolute z-10 right-0',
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
              `rounded-t-md p-0 ml-0 bg-background-main h-[calc(100vh-60px)] z-40 flex flex-col gap-3 ${
                width
                  ? `min-w-[${width}] max-w-[${width}] w-[${width}]`
                  : 'w-full'
              }`,
              asideClassname,
            )}
          >
            <div className="flex items-center justify-between w-full px-3 pt-3">
              <div className="flex items-center justify-between gap-2 w-full">
                <p className="font-semibold text-sm">Agents</p>
                <FiX
                  className="cursor-pointer"
                  size={24}
                  onClick={() => {
                    setShowAgentSidebar(false);

                    if (isInChat && !isInDocument) {
                      setShowActivitySidebar(true);
                    }
                  }}
                />
              </div>
              {/* <div className="rounded-full hover:bg-[#F5F6F7] h-5 w-5 flex items-center justify-center">
                <Button
                  variant="ghost"
                  onClick={() => setShowAgentSidebar(false)}
                  className="p-2 m-0 flex items-center justify-center"
                >
                  <Close className="w-5 h-5" />
                </Button>
              </div> */}
            </div>
            <div className="flex items-center justify-evenly gap-2 px-3 pb-3 border-b border-stroke-card">
              {/* Search */}
              <div className="relative w-full">
                <Input
                  id="search-input-agentsidebar"
                  type="search"
                  placeholder="Search"
                  onChange={(e) => setSearch(e.target.value)}
                  className="!pl-10 w-full"
                />
                <div className="absolute top-1/2 left-2 -translate-y-1/2">
                  <SearchIcon className="w-4" color="#7B7B80" />
                </div>
              </div>
              <div className="items-center flex">
                {/* Sort button */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <TooltipWrapper side="bottom" content="Sort">
                      <Button
                        id="sort-agent-button-sidebar"
                        data-testid="sort-button"
                        variant="ghost"
                        className="text-xs font-medium p-2 flex items-center gap-1 hover:bg-hover-main"
                        onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                      >
                        <Icon.SortIcon className="w-5 h-5 text-icon-main" />
                      </Button>
                    </TooltipWrapper>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-auto" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="agent-name-asc-item-agentsidebar"
                        key="agent-name-asc"
                        textValue="agent-name-asc"
                        className={`cursor-pointer flex items-center gap-1 ${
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
                        className={`cursor-pointer flex items-center gap-1 ${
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
                        className={`cursor-pointer flex items-center gap-1 ${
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
                        className={`cursor-pointer flex items-center gap-1 ${
                          sort === 'date-created-asc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => setSort('date-created-asc')}
                      >
                        Oldest
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                <TooltipWrapper side="bottom" content="New Agent">
                  <Button
                    id="add-agent-button-sidebar"
                    variant="ghost"
                    className="text-xs font-medium p-2 flex items-center gap-1 hover:bg-hover-main"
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
              </div>
            </div>
            <div className="scrollbar overflow-x-hidden pl-3">
              <div>
                <SubHeading
                  level={6}
                  className="font-semibold text-[#0E1629] cursor-pointer"
                >
                  Folders
                </SubHeading>
                <div className="h-full gap-2 mb-4 mt-2 ">
                  {isFoldersLoading ||
                  (isRefetchingFolders && !isFetchingNextPage) ? (
                    <div className="w-full grid grid-cols-3 gap-2 items-center justify-center">
                      {Array.from(
                        { length: getNextFolderNumber },
                        (_, index) => (
                          <Skeleton
                            key={`skeleton-${index}`}
                            className="w-full h-8 rounded-full"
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
                              className="justify-start items-start gap-2 inline-flex"
                            >
                              <div className="flex flex-col justify-start items-start w-full">
                                <Button
                                  id="toggle-folder-button-sidebar"
                                  variant="outline"
                                  key={folder._id}
                                  className="hover:bg-hover-main cursor-pointer m-1 truncate max-w-56 relative rounded-full border border-solid border-stroke-card py-2 px-4 text-xs font-semibold bg-background-main hover:text-text-paragraph"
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
                                    <span className="w-auto relative truncate">
                                      {folder.folder_name}
                                    </span>{' '}
                                    {toggleFolder &&
                                    toggleFolder._id === folder._id ? (
                                      <MdKeyboardArrowUp
                                        size={18}
                                        className="text-xxs flex-shrink-0"
                                      />
                                    ) : (
                                      <MdKeyboardArrowDown
                                        size={18}
                                        className="text-xxs flex-shrink-0"
                                      />
                                    )}
                                  </div>
                                </Button>

                                {toggleFolder &&
                                  toggleFolder._id === folder._id && (
                                    <div className="bg-single-folder rounded-md ml-1 p-2 my-1 w-full justify-start items-start gap-2 inline-flex">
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
                                        <div className="flex items-center justify-center w-full h-full">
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
                        <div className="w-full grid grid-cols-3 gap-2 items-center justify-center">
                          {Array.from(
                            {
                              length: Math.min(folderData.length || 6, 6),
                            },
                            (_, index) => (
                              <Skeleton
                                key={`skeleton-${index}`}
                                className="w-full h-8 rounded-full"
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
                      className="text-xs cursor-pointer"
                      onClick={() => {
                        handleNextPage();
                        setShowLess(!showLess);
                      }}
                    >
                      <span className="flex items-center gap-1">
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
                <SubHeading
                  level={6}
                  className="font-semibold text-[#0E1629] cursor-pointer"
                >
                  Chat Agents
                </SubHeading>
                <div className="h-full mb-4 mt-2 ">
                  {isAgentsLoading ? (
                    <div className="w-full flex items-center justify-center">
                      <AnimatedLoader className="text-text-paragraph" />
                    </div>
                  ) : (
                    <div className="w-full flex flex-wrap">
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
                            // setSelectedAgent={setSelectedAgent}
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
                  className="font-semibold text-[#0E1629] cursor-pointer"
                >
                  Instruct Agents
                </SubHeading>
                <div className="h-full mb-4 mt-2 ">
                  {isAgentsLoading ? (
                    <div className="w-full flex items-center justify-center">
                      <AnimatedLoader className="text-text-paragraph" />
                    </div>
                  ) : (
                    <div className="w-full flex flex-wrap">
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
