/* eslint-disable import/no-cycle */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
// import { suggestReplyService } from '@/dataServices/bebot/suggestReply';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef, useState } from 'react';
// import { useAuthStore } from '@/zustand/stores/authStore';
import { Checkbox } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { cn } from '@/lib/utils';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { Skeleton } from '@/components/ui/skeleton';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import useStreamMessage from '@/hooks/useStreamMessage';
import useChatHooks from '@/hooks/useChatHooks';
import { useLogStore } from '@/zustand/stores/logStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { CheckedState } from '@radix-ui/react-checkbox';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import Flex from '../../Wrappers/Flex';
import ChatCard from './ChatCard';
import ChatBar from './ChatBar';
import ShareButton from '../../Chat/ShareButton';
import ChatScrapedLinks from './ChatScrapedLinks';
import ContextCleared from '../../Chat/ContextCleared';
import UploadCard from '../../MyFiles/UploadCard';
import AgentModule from '../AgentModule';

interface Props {
  agent: IAgent;
}

const ChatBotModal = ({ agent }: Props) => {
  const chatRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(
    null,
  );
  const [clientHeight, setClientHeight] = useState(0);
  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const scrollToBottom = useScrollToBottom();

  const { fileList, setFileList } = useFileStore();
  const { share } = useMainStore(['share']);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { user } = useAuthStore();
  const { createChatThread } = chatThreadService();
  const { getFileProgress } = uploadProgressService();
  const { handleShortSummarize } = useStreamMessage();
  const { uploadToApp, resetState: resetUploadState } = useUploadStore();
  const {
    chatBotFile,
    setChatBotFile,
    isRefetch,
    setIsRefetch,
    isFileUploading,
    setIsFileUploading,
  } = useChatBotResponseStore();
  const { logsParameter } = useLogStore();
  const { handlePromptStats } = useChatHooks();
  const { setChat, chat, payloads, setPayloads, setMessageId, setIsInModal } =
    useChatStore([
      'setChat',
      'chat',
      'payloads',
      'setPayloads',
      'setMessageId',
      'setIsInModal',
    ]);

  const { getAgents } = userAgentService();
  const { getMessageThread } = messageThreadService();
  const [isBotTyping, setIsBotTyping] = useState(chat.botIsTyping);
  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);

  const [threadId, setThreadId] = useState('');

  const isPortrait = useMediaQuery('(orientation: portrait');

  // fetch file progress data
  const {
    data: progressData,
    // isError: progressError,
    // error: progressError,
  } = getFileProgress(chatBotFile.currentFileId, isRefetch);

  const {
    isLoading: agentsLoading,
    isError: agentsError,
    data: agents,
  } = getAgents({
    initialPayload: {
      _id: agent._id,
    },
    enabled: !!agent._id,
  });

  const {
    data: messageThread,
    isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getMessageThread({
    chat_thread_id: threadId,
    limit: 10,
    page: 1,
    sort: 'date-created-desc',
  });

  // memoize agents data to prevent re-rendering
  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  const queryClient = useQueryClient();

  const refetchCommercialUrl = async () => {
    await queryClient.invalidateQueries('agents_user_all');
  };

  useEffect(() => {
    if (!agentsLoading && !agentsError && agents) {
      refetchCommercialUrl();
    }
  }, [agentsLoading, agentsError, agents]);

  useEffect(() => {
    setMessageId(messageThread?.pages[0].data[0]?._id!);
  }, [messageThread?.pages[0].data[0]?._id]);

  const refetchChatHistory = () => {
    getChatHistoryRefetch();
  };

  const handleCheckShare = (checked: CheckedState, chatData: any) => {
    if (checked) {
      if (selectedChatIds) {
        setSelectedChatIds([...selectedChatIds, chatData?._id!]);
      } else {
        setSelectedChatIds([chatData?._id!]);
      }
    } else if (selectedChatIds && !checked) {
      const filteredArray = selectedChatIds.filter(
        (item) => item !== chatData?._id,
      );
      setSelectedChatIds(filteredArray);
    } else {
      setSelectedChatIds([]);
    }
  };

  const handleScroll: React.UIEventHandler<HTMLDivElement> | undefined = (
    e: any,
  ) => {
    if (!chatRef.current) return;
    const target = e;
    if (!target) return;

    const currentScrollY = e.target?.scrollTop;
    if (
      currentScrollY <
      e?.target?.scrollHeight - (e.target?.clientHeight + 300)
    ) {
      // setShowGoDown(false);
    } else {
      // setShowGoDown(true);
    }

    // Do something based on the scroll direction (currentScrollY)
    if (currentScrollY > 0) {
      // Scrolling down
      setScrollDirection('down');
    } else {
      // Scrolling up or at the top
      setScrollDirection('up');
    }
  };

  const messageThreadMemo = useMemo(() => {
    if (messageThread) {
      const data = messageThread.pages.flatMap((queryPage) => queryPage.data);

      return data
        ?.map((chatHistory, index) => {
          return {
            ...chatHistory,
            index,
          };
        })
        .sort((a, b) => {
          const dateComparison =
            new Date(a.date_created).getTime() -
            new Date(b.date_created).getTime();

          if (dateComparison === 0) {
            return b.index - a.index;
          }

          return dateComparison;
        });
    }
    return [];
  }, [messageThread]);

  const isScrollUpFetch = useMemo(() => {
    return (
      messageThreadMemo.length >= 10 &&
      scrollDirection === 'up' &&
      getChatHistoryhasNextPage &&
      !getChatHistoryDataRefetching
    );
  }, [
    messageThreadMemo.length,
    scrollDirection,
    getChatHistoryhasNextPage,
    getChatHistoryDataRefetching,
  ]);

  useEffect(() => {
    setIsBotTyping(chat.botIsTyping);
  }, [chat.botIsTyping]);

  // show user chat initial when query is sent
  const showUserChatInitial = useMemo(() => {
    return (
      isBotTyping &&
      payloads.message &&
      chat.latestChat?.content !== chat.chatJoinedTextResponse
    );
  }, [
    payloads.message,
    chat.latestChat?.content,
    chat.chatJoinedTextResponse,
    isBotTyping,
  ]);

  // show agent chat initial when agent is typing and query is sent
  const showAgentChatInitial = useMemo(() => {
    return (
      (chat.botIsTyping &&
        payloads.message &&
        chat.latestChat?.content !== chat.chatJoinedTextResponse) ||
      chatBotFile.isSummarizing === true
    );
  }, [
    payloads.message,
    chat.botIsTyping,
    chat.latestChat?.content,
    chat.chatJoinedTextResponse,
    chatBotFile.isSummarizing,
  ]);

  useEffect(() => {
    setPayloads({
      ...payloads,
      chatThreadId: threadId,
      agentId: agent._id,
    });

    setIsInModal(true);
  }, [threadId, agent._id]);

  useEffect(() => {
    if (!chatRef?.current && !chat.botIsTyping && getChatHistoryDataLoading)
      return;
    if (chat.requestIsFeedback) return;
    const chatContainer = chatRef?.current;

    const chatContainerHeight = chatContainer?.scrollHeight;

    if (chat.isScrollRefetch) return;

    if (chat.chatJoinedTextResponse !== '' && chat.botIsTyping) return;

    chatContainer?.scrollTo({
      top: chatContainerHeight,
      behavior: 'smooth',
    });
  }, [
    chatRef,
    getChatHistoryhasNextPage,
    chat,
    messageThreadMemo,
    payloads.message,
  ]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      if (
        uploadToApp.UploadedFiles.length !== 0 ||
        isBotTyping ||
        chatBotFile.isDoneUpload === true
      ) {
        scrollToBottom(chatRef);
      }
    }
  }, [uploadToApp.UploadedFiles.length, isBotTyping, chatBotFile.isDoneUpload]);

  useEffect(() => {
    if (topInview && chatRef) {
      if (getChatHistoryhasNextPage && chatRef.current) {
        // Add null check here
        // Store the current scroll position
        const currentScrollPosition = chatRef.current.scrollTop;

        // Fetch the next page of chats
        getChatHistoryNextPage();
        setChat({
          ...chat,
          isScrollRefetch: true,
        });

        setTimeout(() => {
          if (chatRef.current) {
            // Add null check here
            chatRef.current.scrollTo({
              top: currentScrollPosition,
            });
          }
        }, 0);
      }
    }
  }, [topInview, chatRef, getChatHistoryhasNextPage, chat.isScrollRefetch]);

  useEffect(() => {
    if (!messageThreadMemo.length) return;

    const data = messageThread?.pages.flatMap((queryPage) => queryPage.data);
    const lastChat = data?.[0];

    const activeAgent: IAgent = lastChat?.agent as IAgent;
    const chatIsImage = '';

    const doneChat =
      lastChat?.content === chat.chatJoinedTextResponse ||
      chat.latestChat?.content === chat.chatJoinedTextResponse;
    // !!lastChat?.error_message;

    if (doneChat) {
      setFileList([]);
      setPayloads({ ...payloads, message: '' });
    }

    setChat({
      ...chat,
      // latestChat: lastChat!,
      activeBot: chatIsImage ? chat.activeBot : activeAgent,
      botIsTyping: chatIsImage ? false : doneChat,
      chatJoinedTextResponse:
        !chatIsImage || doneChat ? '' : chat.chatJoinedTextResponse,
      refetch: refetchChatHistory,
    });
  }, [messageThreadMemo]);

  // summarize file when progress is done
  useEffect(() => {
    if (
      progressData &&
      progressData.data.progress === 100 &&
      progressData.data.status === 'Done' &&
      isRefetch
    ) {
      setChatBotFile({
        isDoneUpload: true,
        isSummarizing: true,
      });
      setFileList([]);
      resetUploadState();
      setIsRefetch(false);
      handleShortSummarize(
        {
          agent_id: agent._id!,
          chat_thread_id: threadId!,
          file_id: chatBotFile.currentFileId,
          user_id: user?._id,
          access_token: user?.token,
          remaining_tokens: payloads.remaining_tokens,
          model: 'gpt-4o',
          timezone: logsParameter?.timezone,
        },
        {
          onProgress: (joinedText: string) => {
            const data = joinedText.replace(/"data": \[(.*?)\][\s\S]*/g, '');
            setChat({
              ...chat,
              chatJoinedTextResponse: data,
              botIsTyping: true,
            });
            setChatBotFile({
              isDoneUpload: false,
              isSummarizing: true,
            });
          },
          onDoneProgress: async () => {
            const response = await getChatHistoryRefetch();
            if (response.data) {
              const historyData = response.data.pages.flatMap(
                (queryPage) => queryPage.data,
              );

              if (historyData.length > 0) {
                setChat({ ...chat, botIsTyping: false });
                setChatBotFile({ isSummarizing: false });
                handlePromptStats(agent?._id);
                setIsFileUploading(false);
              }
            }
          },
          onError: () => {
            setChat({
              ...chat,
              chatJoinedTextResponse: '',
              botIsTyping: false,
            });
            setChatBotFile({ currentFileId: '' });
            setIsRefetch(false);
          },
        },
      );
    }
  }, [progressData, chatBotFile, chat, isRefetch, messageThread]);

  // create chat thread when chat thread id is null or empty
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (
          messageThreadMemo[0]?.chat_thread_id[0]?._id === null ||
          messageThreadMemo[0]?.chat_thread_id[0]?._id === undefined ||
          messageThreadMemo[0]?.chat_thread_id[0]?._id === ''
        ) {
          const createChatThreadResponse = await createChatThreadMutation({
            agent_id: agent._id,
          });

          const chatThreadId = createChatThreadResponse._id;
          setThreadId(chatThreadId);
        } else {
          setThreadId(messageThreadMemo[0]._id);
        }
      } catch (error) {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message,
        });
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    // abort xhr request whenever component unmounts
    abortControllerRef.current = new AbortController();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <Flex
      variant="centeredStart"
      className="w-full h-[calc(100vh-160px)] border border-stroke-card rounded-md"
    >
      <div className="bg-input-and-foreground-main w-[600px] h-full  rounded-bl-md rounded-tl-md ">
        <div
          ref={chatRef}
          onScroll={handleScroll}
          className={cn(
            'w-full h-full flex flex-col-reverse items-center justify-start relative overflow-y-auto scrollbar pt-4',
            isPortrait && 'flex-col justify-end overflow-hidden',
          )}
          style={{ paddingBottom: `${isPortrait ? 0 : clientHeight + 140}px` }}
        >
          <div
            // className={`w-full pl-3 pr-5 relative ${
            //   messageThreadMemo.length ? '' : 'h-full'
            // }`}
            className={cn(
              'w-full pl-3 pr-5 relative',
              !messageThreadMemo.length && 'h-full',
              isPortrait && 'pl-0 pr-0',
            )}
          >
            <Flex variant="centered" className="relative h-full">
              <Flex className="overflow-hidden h-full gap-2 flex-col w-full ml-2 mr-0.5">
                {isScrollUpFetch ? (
                  <div className="w-full text-center h-[4rem]" ref={topRef}>
                    {/* <Spin /> */}
                    <Skeleton className="w-full h-3" />
                  </div>
                ) : null}

                {messageThreadMemo.length ? (
                  messageThreadMemo.map((chatData) => {
                    const isUser = chatData.role === 'user';
                    const scrapedLinks = chatData.scraped_links || [];

                    return (
                      <Flex
                        key={`chatcard-container-${chatData._id}`}
                        variant="centered"
                        className="gap-2"
                      >
                        {share.isShareMode && (
                          <Checkbox
                            className="mt-2"
                            onCheckedChange={(checked) =>
                              handleCheckShare(checked, chatData)
                            }
                          />
                        )}
                        <Flex
                          key={chatData._id}
                          variant="centered"
                          className="flex-col w-full gap-2 my-2"
                        >
                          {chatData.role === 'assistant' && (
                            <ChatCard
                              chat={chatData as any}
                              message={chatData.content!}
                              custom={{
                                position: 'left',
                                name: agent.agent_name,
                                avatar: agent.avatar!,
                                file: fileList?.[0],
                              }}
                              refetch={getChatHistoryRefetch}
                              welcomeMessage={
                                chatData.content ===
                                agentsDataMemo[0].welcome_message
                              }
                            />
                          )}
                          {chatData.role === 'user' && (
                            <ChatCard
                              chat={chatData as any}
                              message={chatData.content!}
                              custom={{
                                position: 'right',
                                name: ellipseText(user.username, 20),
                                file: fileList?.[0],
                              }}
                              refetch={getChatHistoryRefetch}
                            />
                          )}

                          {scrapedLinks?.length && !isUser ? (
                            <ChatScrapedLinks scrapedLinks={scrapedLinks} />
                          ) : null}

                          {chatData.is_context_cleared && <ContextCleared />}
                        </Flex>
                      </Flex>
                    );
                  })
                ) : payloads.message.length ||
                  chat.chatJoinedTextResponse.length ? null : (
                  <div className="flex items-center justify-center w-full h-full text-gray-400">
                    No messages, start chatting
                  </div>
                )}
                <Flex variant="centered" className="flex-col w-full gap-2">
                  {showUserChatInitial ? (
                    <ChatCard
                      message={payloads.message}
                      custom={{
                        position: 'right',
                        name: ellipseText(user.username, 20),
                        file: fileList?.[0],
                      }}
                    />
                  ) : null}

                  {showAgentChatInitial ? (
                    <ChatCard
                      message={chat.chatJoinedTextResponse}
                      custom={{
                        position: 'left',
                        name:
                          chat.latestChat?.agent?.agent_name ||
                          chat.activeBot?.agent_name! ||
                          agent.agent_name!,
                        avatar:
                          chat.latestChat?.agent?.avatar! || agent.avatar!,
                        blink: true,
                      }}
                    />
                  ) : null}
                </Flex>

                {uploadToApp.UploadedFiles &&
                  uploadToApp.UploadedFiles.length !== 0 && (
                    <div className="items-end self-end w-[380px] pb-6">
                      {uploadToApp.UploadedFiles.map((item) => {
                        return (
                          <UploadCard
                            callBackFunc={async ({ clearUpload }) => {
                              await getChatHistoryRefetch();
                              queryClient.invalidateQueries({
                                queryKey: ['chat_thread_files'],
                              });
                              clearUpload();
                            }}
                            isInAgents
                            uploadFrom="chatAgent"
                            key={item.title}
                            upload={item}
                            currentChatRoomId={threadId!}
                          />
                        );
                      })}
                    </div>
                  )}
              </Flex>
            </Flex>
          </div>

          <div
            // className={`lg:fixed sticky bottom-14 mx-5 max-w-[560px] justify-center w-full ${
            //   share.isShareMode && 'ml-5'
            // } `}
            className={cn(
              'lg:fixed sticky bottom-14 mx-5 max-w-[560px] justify-center w-full',
              share.isShareMode && 'ml-5',
              isPortrait && 'bottom-2 ml-6',
            )}
          >
            {share.isShareMode ? (
              <ShareButton />
            ) : (
              <ChatBar
                refetch={getChatHistoryRefetch}
                setClientHeight={setClientHeight}
                abortController={abortControllerRef.current}
                progressLoading={isFileUploading}
              />
            )}
          </div>
        </div>
      </div>
      <AgentModule
        agents={agentsDataMemo}
        // refetch={refetchAgents}
        isModal
        isAgentsLoading={agentsLoading}
      />
    </Flex>
  );
};

export default ChatBotModal;
