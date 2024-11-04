/* eslint-disable no-constant-condition */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs } from '@/components/ui/tabs';
import { toast } from '@/components/ui/use-toast';
import { agentServices } from '@/dataServices/buboy/agentServices';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import {
  IAddAgentRequestPayload,
  IShareAgentRequestPayload,
} from '@/lib/typings/IAgentShare';
import { cn } from '@/lib/utils';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';

import { TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AiOutlineLike, AiOutlineUser } from 'react-icons/ai';
import { IoIosLink, IoLogoFacebook, IoLogoTwitter } from 'react-icons/io';
import {
  PiEyeLight,
  PiRocketLaunchLight,
  PiShareNetwork,
} from 'react-icons/pi';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import defaultAvatar from '@/assets/defaultAvatar.png';
import LikeButton from '@/assets/icons/LikeButton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useInView } from 'react-intersection-observer';
import { Skeleton } from '@/components/ui/skeleton';
import { FaCode } from 'react-icons/fa';
import { Icon } from '@iconify/react';
import { useTheme } from '@/providers/ThemeProvider';
import { Flex } from '../Wrappers';
import AgentModuleCard from './AgentModuleCard';
import ChatBotFiles from './FileUpload/ChatBotFiles';
import AgentModuleSkeleton from '../Skeletons/AgentModuleSkeleton';

interface Props {
  agents: IAgent[];
  isAgentsLoading?: boolean;
  isModal?: boolean;
}

const AgentModule = ({ agents, isAgentsLoading, isModal }: Props) => {
  const navigate = useNavigate();
  const { shareAgents, addAgent, getAgentsList } = agentServices();
  const { getChatThreadFiles } = chatThreadService();
  const [searchParams] = useSearchParams();
  const { handleShareStats } = useChatHooks();
  const { setBotName, setAgentUserId, isShareLoading } = useAgentListStore([
    'setBotName',
    'setAgentUserId',
    'isShareLoading',
  ]);
  const { setChatBotFile } = useChatBotResponseStore();
  const { user } = useAuthStore();
  const { theme } = useTheme();

  const queryClient = useQueryClient();
  const hide = searchParams.get('agent');
  const [shareLink, setShareLink] = useState('');
  const [inMyAgents, setInMyAgents] = useState(false);
  const [isCheckingList, setIsCheckingList] = useState(false);

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const { mutateAsync: addAgentMutation } = useMutation(addAgent);

  const {
    data: filesData,
    refetch: refetchFiles,
    isRefetching: isRefetchingFiles,
    hasNextPage: hasNextPageFiles,
    fetchNextPage: fetchNextPageFiles,
    isFetchingNextPage: isFetchingNextPageFiles,
    isLoading: isLoadingFiles,
  } = getChatThreadFiles({
    payload: {
      chat_thread_id: agents[0]?.chat_thread_id,
      limit: 10,
      page: 1,
      sort: 'date_created-desc',
    },
    enabled: agents[0]?.chat_thread_id !== undefined,
  });

  const filesDataMemo = useMemo(() => {
    if (filesData) {
      return filesData.pages.flatMap((page) => page.data);
    }
    return [];
  }, [filesData]);

  const handleShareButtonClick = async (payload: IShareAgentRequestPayload) => {
    try {
      const response = await shareAgents({ share_id: agents[0].share_id });

      if (response.success) {
        const url = `${window.location.origin}/shared?agent=${payload.agent_type}&agentId=${response.data[0].agent[0]._id}&share_id=${response.data[0].share_id}`;
        copyText(url, 'Agent Link Copied!');
        setShareLink(url);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const checkAgentsList = async () => {
    if (agents.length === 0 || !user._id) return;

    try {
      const response = await getAgentsList({
        agent_id: agents.length > 0 ? agents[0]._id : '',
        user_id: user._id,
      });

      setInMyAgents(response.is_added);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCheckingList(false);
    }
  };

  const handleAddAgentToList = async (payload: IAddAgentRequestPayload) => {
    try {
      setIsCheckingList(true);
      await addAgentMutation(payload);
      const action = payload.method === 'add' ? 'added' : 'removed';
      toast({
        variant: 'success',
        title: 'Success',
        description: `Agent ${action} successfully!`,
      });

      queryClient.invalidateQueries('agents_user_all');

      checkAgentsList();

      if (!isModal) {
        navigate(MAIN_ROUTES.AGENTS.MY_AGENTS);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const filesIds = useMemo(() => {
    return filesDataMemo.map((item) =>
      item.file_details.map((file) => file._id),
    );
  }, [filesDataMemo]);

  useEffect(() => {
    if (agents.length > 0) {
      setBotName(agents[0].agent_name || '');
      setAgentUserId(agents[0].user_id);
    }
  }, [agents]);

  useEffect(() => {
    setChatBotFile({
      refetch: refetchFiles,
      isInAgents: true,
      chatThreadId: agents[0]?.chat_thread_id,
      multipleFiles: filesIds,
    });
  }, [filesIds, refetchFiles, agents]);

  useEffect(() => {
    if (bottomInView && hasNextPageFiles && !isRefetchingFiles) {
      fetchNextPageFiles();
    }
  }, [bottomInView]);

  // console.log(hasNextPageFiles);

  return (
    <div
      className={cn(
        'grid grid-cols-1 bg-home-card text-text-paragraph',
        !isModal && agents.length > 0
          ? agents[0].agent_type === 'chat_bot'
            ? 'h-[calc(100vh-160px)] w-[400px] rounded-md'
            : 'h-[calc(100vh-50px)] max-w-[280px] pb-2'
          : '',
        isModal && agents.length > 0
          ? agents[0].agent_type === 'chat_bot'
            ? 'h-[calc(100vh-163px)]'
            : 'h-[calc(100vh-200px)]'
          : '',
        isModal &&
          'xl:w-[380px] w-[300px] h-full rounded-r-md border-l border-borderColor-400',
      )}
    >
      <div className="p-4 overflow-x-hidden overflow-y-auto scrollbar">
        {isAgentsLoading ? (
          <div className="w-full h-full overflow-y-hidden">
            <AgentModuleSkeleton />
          </div>
        ) : (
          <div>
            <div className="flex items-center w-full gap-3 pb-2">
              <Avatar className="flex-shrink-0 w-10 h-10">
                <span className="inner-shadow-avatar">
                  <AvatarImage
                    src={
                      agents.length > 0 && agents[0].avatar
                        ? (agents[0].avatar as string)
                        : defaultAvatar
                    }
                    className="rounded-full"
                  />
                </span>
                <AvatarFallback className="flex items-center justify-center w-10 h-10 bg-background-main border rounded-full border-black/30">
                  <Icon icon="svg-spinners:3-dots-fade" />
                </AvatarFallback>
              </Avatar>

              <div className="grid w-full space-y-1">
                <p className="text-lg font-bold truncate">
                  {agents.length > 0 ? agents[0].agent_name : ''}
                </p>
                <p className="flex w-full gap-2 text-sm truncate">
                  <AiOutlineUser size={15} />
                  <span className="-mt-[2px] truncate w-full">
                    {agents.length > 0 ? agents[0].created_by : ''}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p
                title={agents.length > 0 ? agents[0].agent_description : ''}
                className="text-xs break-words h-fit line-clamp-5"
              >
                {agents.length > 0 ? agents[0].agent_description : ''}
              </p>
              <p
                className={cn(
                  'text-xs border-2 px-3 py-0.5 w-fit rounded-md',
                  agents.length > 0
                    ? agents[0].agent_type === 'chat_bot' || hide === 'chatbot'
                      ? 'text-[#7D29D1] border-[#7D29D1] bg-[#F1E6FC]'
                      : 'text-[#1462EC] border-[#1462EC] bg-[#E6ECFC]'
                    : '',
                )}
              >
                {agents.length > 0
                  ? agents[0].agent_type === 'chat_bot' || hide === 'chatbot'
                    ? 'Chat'
                    : 'Instruct'
                  : ''}
              </p>
            </div>

            {/* embed and add to list button */}
            <Flex
              variant="centered"
              className="items-center justify-between py-4 "
            >
              <div className="flex gap-1">
                {(agents.length > 0 &&
                  agents[0].shared_with?.includes(user._id)) ||
                inMyAgents ? (
                  <Flex className="gap-1">
                    <Button
                      id="remove-agent-button-chat"
                      variant="outline"
                      size="sm"
                      className={`bg-background-main border-stroke-card hover:bg-hover-card hover:text-text-paragraph ${
                        user?._id ===
                          (agents.length > 0 ? agents[0].user_id : '') &&
                        'hidden'
                      }`}
                      onClick={() =>
                        handleAddAgentToList({
                          agent_id: [agents.length > 0 ? agents[0]._id : ''],
                          method: 'remove',
                        })
                      }
                      disabled={isCheckingList}
                    >
                      <p className="flex items-center gap-2">Remove</p>
                    </Button>
                    <Button
                      id="view-agents-button-agent"
                      variant="outline"
                      size="sm"
                      className={cn(
                        'bg-background-main border-stroke-card hover:bg-hover-card hover:text-text-paragraph',
                        user?._id ===
                          (agents.length > 0 ? agents[0].user_id : '') &&
                          'hidden',
                        !isModal && 'hidden',
                      )}
                      onClick={() => {
                        window.location.href = MAIN_ROUTES.AGENTS.MY_AGENTS;
                      }}
                    >
                      <p className="flex items-center">View My Agents</p>
                    </Button>
                  </Flex>
                ) : (
                  <Button
                    id="add-agent-button-chat"
                    variant="outline"
                    size="sm"
                    className={`bg-background-main border-stroke-card hover:bg-hover-card hover:text-text-paragraph ${
                      user?._id ===
                        (agents.length > 0 ? agents[0].user_id : '') && 'hidden'
                    }`}
                    onClick={() =>
                      handleAddAgentToList({
                        agent_id: [agents.length > 0 ? agents[0]._id : ''],
                        method: 'add',
                      })
                    }
                    disabled={isCheckingList}
                  >
                    <p className="flex items-center gap-2">
                      <Plus size={15} />
                      Add to list
                    </p>
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger
                    id="share-dropdown-agentchat"
                    className="flex items-center border-stroke-card border  justify-center bg-background-main hover:bg-hover-card px-3 py-[7px] shadow-sm font-medium text-text-main text-xs duration-300  rounded-md "
                  >
                    <PiShareNetwork size={15} className="mr-2" />
                    Share
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className={cn(
                      'p-1 text-gray-700',
                      theme !== 'light' && 'text-text-paragraph',
                    )}
                    // className="p-1 text-gray-700 "
                  >
                    <DropdownMenuItem
                      id="copy-link-item-agentchat"
                      className="gap-1 text-xs"
                      onClick={() => {
                        handleShareButtonClick({
                          share_id: agents[0].share_id,
                          agent_type: agents[0].agent_type,
                        });
                        handleShareStats(agents[0]._id);
                      }}
                    >
                      <IoIosLink size={15} /> Copy link
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      id="share-on-twitter-agentchat"
                      className="gap-2 text-xs"
                    >
                      <a
                        className="flex gap-2"
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                          shareLink,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          handleShareButtonClick({
                            share_id: agents[0].share_id,
                            agent_type: agents[0].agent_type,
                          });
                          handleShareStats(agents[0]._id);
                        }}
                      >
                        <IoLogoTwitter size={15} /> Share on Twitter
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      id="share-on-facebook-item-agentchat"
                      className="flex gap-2 text-xs"
                    >
                      <a
                        className="flex gap-2"
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                          shareLink,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          handleShareButtonClick({
                            share_id: agents[0].share_id,
                            agent_type: agents[0].agent_type,
                          });
                          handleShareStats(agents[0]._id);
                        }}
                      >
                        <IoLogoFacebook size={15} /> Share on Facebook
                      </a>
                    </DropdownMenuItem>
                    {/* <DropdownMenuItem
                className="gap-2 text-xs"
                onClick={() => {
                  handleShareStats(agents[0]._id);
                }}
              >
                <LinkedinShareButton
                  className="flex gap-2"
                  url="https://app-staging.salina.app/"
                >
                  <IoLogoLinkedin size={15} />
                  Share on LinkedIn
                </LinkedinShareButton>
              </DropdownMenuItem> */}
                  </DropdownMenuContent>
                </DropdownMenu>
                {user?._id === (agents.length > 0 ? agents[0].user_id : '') && (
                  <Button
                    id="embed-agent-button-chat"
                    // disabled={agents[0].agent_type === 'instruct_bot'}
                    size="sm"
                    onClick={() => {
                      if (agents[0].agent_type === 'chat_bot') {
                        navigate(
                          `${MAIN_ROUTES.AGENTS.EMBED_CHAT_BOT_CUSTOMIZE}?agentId=${agents[0]._id}`,
                        );

                        return;
                      }

                      navigate(
                        `${MAIN_ROUTES.AGENTS.EMBED_INSTRUCT_BOT_CUSTOMIZE}?agentId=${agents[0]._id}`,
                      );
                    }}
                    className={cn(
                      'duration-300 bg-secondary-500 hover:bg-secondary-400',
                      theme !== 'light' && 'hover:bg-hover-card',
                    )}
                  >
                    <p className="flex items-center gap-2">
                      <FaCode size={15} />
                      Embed
                    </p>
                  </Button>
                )}
              </div>

              <LikeButton
                agentId={agents.length > 0 ? agents[0]._id : ''}
                userId={agents.length > 0 ? agents[0].user_id : ''}
              />
            </Flex>
            {/* sharelink and api endpoint with agent statistics */}
            {/* {agents.length > 0
        ? agents[0].agent_type === 'chat_bot' || hide === 'chatbot'
          ? 'Chat'
          : 'Instruct'
        : ''} */}
            {agents.length > 0 ? (
              agents[0].agent_type === 'chat_bot' || hide === 'chat_bot' ? (
                <Tabs defaultValue="links" className="w-full rounded-md">
                  <TabsList className="p-1 mb-4 text-sm font-semibold bg-gray-500 rounded-md w-fit">
                    <TabsTrigger
                      id="links-tab-agentchat"
                      value="links"
                      className="data-[state=active]:bg-home-card rounded-md py-1 px-3 data-[state=inactive]:text-placeholder-main"
                    >
                      Links
                    </TabsTrigger>
                    <TabsTrigger
                      id="files-tab-agentchat"
                      value="files"
                      className="data-[state=active]:bg-home-card rounded-md py-1 px-3 data-[state=inactive]:text-placeholder-main"
                    >
                      Files
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="links">
                    <div className="w-full">
                      <div className="space-y-3">
                        {agents[0].is_public === true && (
                          <div className="space-y-1">
                            <p className="text-xs font-semibold">Share link</p>
                            <Flex className="items-center h-full space-x-2">
                              <p className="w-auto p-2 text-xs truncate bg-background-main border rounded-md border-stroke-card">
                                {`${window.location.origin}/shared?agents=${agents[0].agent_type}&agentId`}
                              </p>
                              <Button
                                id="copy-link-button-chat"
                                variant="outline"
                                size="sm"
                                className="bg-background-main"
                                disabled={isShareLoading}
                                onClick={() => {
                                  handleShareButtonClick({
                                    share_id: agents[0].share_id,
                                    agent_type: agents[0].agent_type,
                                  });
                                  handleShareStats(agents[0]._id);
                                }}
                              >
                                Copy link
                              </Button>
                            </Flex>
                          </div>
                        )}

                        {/* <div className="space-y-1">
                      <p className="text-xs font-semibold">API Endpoint</p>
                      <Flex className="items-center h-full space-x-2">
                        <p className="w-auto p-2 text-xs truncate bg-white border-2 rounded-md border-borderColor-400">
                          {agents.length > 0 ? agents[0].commercial_url : ''}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-white"
                          onClick={() => {
                            copyText(
                              agents.length > 0 ? agents[0].commercial_url : '',
                              'API Endpoint link copied!',
                            );
                          }}
                        >
                          Copy link
                        </Button>
                      </Flex>
                    </div> */}
                      </div>
                      <div className="w-full pt-3 space-y-2">
                        <p className="text-sm font-semibold">Overview</p>
                        <div className="grid gap-3 xl:grid-cols-2">
                          <AgentModuleCard
                            title="Missions"
                            icon={PiRocketLaunchLight}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_mission,
                              ) as number
                            }
                          />
                          <AgentModuleCard
                            title="Views"
                            icon={PiEyeLight}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_view,
                              ) as number
                            }
                          />
                          <AgentModuleCard
                            title="Shares"
                            icon={PiShareNetwork}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_share,
                              ) as number
                            }
                          />
                          <AgentModuleCard
                            title="Likes"
                            icon={AiOutlineLike}
                            count={
                              abbreviateNumber(
                                agents[0].agent_total_likes,
                              ) as number
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="files">
                    <div className="w-full">
                      {isLoadingFiles && !isFetchingNextPageFiles ? (
                        <div>
                          <Skeleton className="w-full h-14" />
                        </div>
                      ) : filesDataMemo?.length > 0 ? (
                        <>
                          {filesDataMemo.map((files) => (
                            <div
                              key={files._id}
                              className="flex flex-col w-full gap-4 mb-4"
                            >
                              {files?.file_details.length > 0 ? (
                                files.file_details.map((file) => (
                                  <ChatBotFiles
                                    key={file._id}
                                    file={file}
                                    is_used={file.is_used}
                                    chat_thread_id={agents[0].chat_thread_id!}
                                  />
                                ))
                              ) : (
                                <div className="mt-3">
                                  <p className="text-sm font-medium">
                                    No files available
                                  </p>
                                </div>
                              )}
                            </div>
                          ))}
                        </>
                      ) : (
                        <div>
                          <p>No files available</p>
                        </div>
                      )}
                      {hasNextPageFiles && (
                        <div ref={bottomRef} className="mt-4">
                          {isFetchingNextPageFiles && (
                            <Skeleton className="w-full h-14" />
                          )}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="w-full rounded-md ">
                  <div className="space-y-3">
                    {agents[0].is_public === true && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold">Share link</p>
                        <Flex className="items-center h-full space-x-2">
                          <p className="w-full p-2 pr-3 text-xs truncate bg-background-main border-2 rounded-md border-stroke-card">
                            {`${window.location.origin}/shared?agent=${agents[0].agent_type}&chatThreadId=${agents[0].chat_thread_id}`}
                          </p>
                          <Button
                            id="copy-public-link-button-chat"
                            variant="outline"
                            size="sm"
                            className="bg-background-main border-stroke-card hover:bg-hover-card hover:text-text-paragraph"
                            disabled={isShareLoading}
                            onClick={() => {
                              handleShareButtonClick({
                                share_id: agents[0].share_id,
                                agent_type: agents[0].agent_type,
                              });
                              handleShareStats(agents[0]._id);
                            }}
                          >
                            Copy link
                          </Button>
                        </Flex>
                      </div>
                    )}

                    {/* <div className="space-y-1">
                  <p className="text-xs font-semibold">API Endpoint</p>
                  <Flex className="items-center h-full space-x-2">
                    <p className="w-full p-2 text-xs truncate bg-white border-2 rounded-md border-borderColor-400">
                      {agents.length > 0 ? agents[0].commercial_url : ''}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-white"
                      onClick={() => {
                        copyText(
                          agents.length > 0 ? agents[0].commercial_url : '',
                          'API Endpoint link copied!',
                        );
                      }}
                    >
                      Copy link
                    </Button>
                  </Flex>
                </div> */}
                  </div>
                  <div className="w-full pt-3 space-y-2 ">
                    <p className="text-sm font-semibold">Overview</p>
                    <div className="grid grid-cols-1 gap-2">
                      <AgentModuleCard
                        title="Missions"
                        icon={PiRocketLaunchLight}
                        count={
                          abbreviateNumber(
                            agents.length > 0
                              ? agents[0].agent_total_mission
                              : 0,
                          ) as number
                        }
                      />
                      <AgentModuleCard
                        title="Views"
                        icon={PiEyeLight}
                        count={
                          abbreviateNumber(
                            agents.length > 0 ? agents[0].agent_total_view : 0,
                          ) as number
                        }
                      />
                      <AgentModuleCard
                        title="Shares"
                        icon={PiShareNetwork}
                        count={
                          abbreviateNumber(
                            agents.length > 0 ? agents[0].agent_total_share : 0,
                          ) as number
                        }
                      />
                      <AgentModuleCard
                        title="Likes"
                        icon={AiOutlineLike}
                        count={
                          abbreviateNumber(
                            agents.length > 0 ? agents[0].agent_total_likes : 0,
                          ) as number
                        }
                      />
                    </div>
                  </div>
                </div>
              )
            ) : (
              ''
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentModule;
