/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import AgentSelected from '@/components/customs/Chat/AgentSelected';
import BotChat from '@/components/customs/Chat/BotChat';
import SourceCard from '@/components/customs/Chat/SourceCard';
import UserChat from '@/components/customs/Chat/UserChat';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import ChatMinimap from '@/components/customs/Minimap/ChatMinimap';
import ShareChatWorknoteSidebar from '@/components/customs/Sidebar/ShareChatWorknoteSidebar';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getInitials } from '@/lib/helpers/getInitials';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import {
  FileItem,
  IContinueChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { IUser } from '@/lib/typings/IUser';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { scrapedLinkSchema } from '@/schema/bebot';
import '@/styles/scrollbar.css';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { shareStore } from '@/zustand/stores/shareStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GrAdd, GrLinkNext } from 'react-icons/gr';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import Login from '../auths/Login';

interface SalinaUser {
  state: {
    user: IUser;
  };
}

const ShareChat = () => {
  const { getSharedChat, continueChat } = chatHistoryService();
  // const { user } = useAuthStore();
  const {
    isWaitingContinueChat,
    // setIsWaitingContinueChat,
    // isNewChatClicked,
    setIsNewChatClicked,
  } = shareStore();

  const [searchParams] = useSearchParams();
  const token = searchParams.get('shareid');

  const [openSourceModal, setOpenSourceModal] = useState(false);
  const [scrapedLinks] = useState<Array<z.infer<typeof scrapedLinkSchema>>>();

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const { ref: bottomRef } = useInView({
    threshold: 0,
  });
  const chatRef = useRef<HTMLDivElement>(null);

  const messageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { theme } = useTheme();

  const [currentlyVisibleMessageIndex, setCurrentlyVisibleMessageIndex] =
    useState<number | null>(null);

  const { highlightedMessagePairIndex, totalMessagePairs } = useChatroomStore();

  // Get shared chat history
  const {
    data: sharedHistory,
    isLoading,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    error: sharedHistoryError,
  } = getSharedChat({
    payload: { share_id: token!, page: 1 },
    enabled: !!token,
    retry: 1,
  });

  const chatRoomId = sharedHistory?.pages[0].data[0].chat_room_id;

  const messagePairObserver = useRef<IntersectionObserver | null>(null);

  // Memoized chat history
  const chatHistory = useMemo(() => {
    if (sharedHistory) {
      return sharedHistory.pages
        .flatMap((queryPage) => queryPage.data)
        .reverse();
    }
    return [];
  }, [sharedHistory]);

  // Scroll to bottom when chat history is first loaded
  useEffect(() => {
    if (
      chatHistory &&
      chatHistory.length > 0 &&
      chatRef.current &&
      !isLoading &&
      !isFetchingNextPage
    ) {
      setTimeout(() => {
        if (chatRef.current) {
          chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [chatHistory.length, isLoading, isFetchingNextPage]);

  const shareid = searchParams.get('shareid');
  const { setModalConfig, showPdfViewer } = useMainStore([
    'setModalConfig',
    'showPdfViewer',
  ]);

  const { mutateAsync: continueChatMutation, isLoading: isContinueLoading } =
    useMutation(continueChat);

  // Get current user from local storage instead of using auth store
  const getCurrentUser = () => {
    const userDetails = localStorage.getItem('unified_salina_user');
    return userDetails
      ? (JSON.parse(userDetails) as SalinaUser).state.user
      : null;
  };

  // Process continue chat
  const processContinueChat = async (payload: IContinueChatRequestPayload) => {
    const currentUser = getCurrentUser();
    const isOwner = currentUser?._id === chatHistory[0]?.user_id;

    if (isOwner) {
      window.location.href = `${MAIN_ROUTES.CHAT}?rid=${payload.chat_room_id}`;
    } else {
      const chatroomresponse = await continueChatMutation({
        share_id: payload.share_id,
      });

      window.location.href = `${MAIN_ROUTES.CHAT}?rid=${chatroomresponse.data.chat_room_id}`;
    }
  };

  // Handle continue chat
  const handleContinueChat = async (payload: IContinueChatRequestPayload) => {
    try {
      const currentUser = getCurrentUser();

      if (!currentUser?.is_user_verified) {
        sessionStorage.setItem('continueChatPayload', JSON.stringify(payload)); // Store payload in session storage
        localStorage.setItem('shareId', payload.share_id);
        setModalConfig({
          modalOpen: true,
          modalChildren: <Login type="continue" />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        await processContinueChat(payload);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Initialize intersection observer for message pairs. For manual scrolling
  useEffect(() => {
    messagePairObserver.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(
              entry.target.getAttribute('data-index') || '0',
              10,
            );
            setCurrentlyVisibleMessageIndex(index);
          }
        });
      },
      {
        threshold: 0.3,
        rootMargin: '-20% 0px -20% 0px',
      },
    );

    return () => {
      if (messagePairObserver.current) {
        messagePairObserver.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    const handleUserScroll = () => {
      if (messagePairObserver.current) {
        messageRefs.current.forEach((ref, idx) => {
          if (ref) {
            ref.setAttribute('data-index', idx.toString());
            messagePairObserver.current?.observe(ref);
          }
        });
      }
    };
    window.addEventListener('wheel', handleUserScroll, { passive: true });
  }, []);

  // Observe message pair elements when they change
  useEffect(() => {
    if (messagePairObserver.current) {
      messagePairObserver.current.disconnect();

      messageRefs.current.forEach((ref, index) => {
        if (ref) {
          ref.setAttribute('data-index', index.toString());
          messagePairObserver.current?.observe(ref);
        }
      });
    }
  }, [chatHistory.length]);

  // Infinite scroll
  // useEffect(() => {
  //   if (bottomInview) {
  //     if (chatRef && chatRef.current && hasNextPage) {
  //       fetchNextPage();

  //       setTimeout(() => {
  //         if (chatRef && chatRef.current) {
  //           chatRef.current.scrollTop = chatRef.current.scrollHeight - 10;
  //         }
  //       }, 500);
  //     }
  //   }
  // }, [bottomInview, chatRef, fetchNextPage, hasNextPage]);

  useEffect(() => {
    if (topInview && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [topInview, hasNextPage, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      const { scrollHeight } = chatRef.current;

      if (isContinueLoading) {
        chatRef.current.scrollTop = scrollHeight;
      }
    }
  }, [chatRef, isContinueLoading]);

  // Add state for worknote sidebar
  const [showWorknoteSidebar, setShowWorknoteSidebar] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null,
  );

  // Check if chat history contains document blocks

  if (isLoading && !isFetchingNextPage) {
    return (
      <div
        className={cn(
          '-mt-20 flex h-full w-screen items-center justify-center rounded-lg bg-background-main',
          !getCurrentUser()?.token && 'mt-0 h-screen',
        )}
      >
        <AnimatedLoader
          className="!me-0 aspect-square text-text-paragraph"
          height={25}
          width={25}
        />
      </div>
    );
  }

  if (isWaitingContinueChat) {
    return (
      <div className="-mt-20 flex h-full w-full items-center justify-center rounded-lg bg-background-main" />
    );
  }

  if (!token || sharedHistoryError || chatHistory.length === 0) {
    return <ErrorPage />;
  }

  return (
    <div
      className={cn(
        'relative h-full w-full rounded-lg bg-nav-main p-2',
        !getCurrentUser()?.token && 'h-[calc(100vh-56px)]',
      )}
    >
      <div className="ml-[15px]">
        <ChatMinimap
          chatHistory={chatHistory}
          messagesCount={chatHistory.length}
          currentlyVisibleIndex={currentlyVisibleMessageIndex}
          setCurrentlyVisibleMessageIndex={setCurrentlyVisibleMessageIndex}
          messagePairObserver={messagePairObserver}
          messageRefs={messageRefs}
          isFetchingChatHistory={isLoading}
          chatContainerRef={chatRef}
          chatRoomId={chatRoomId || ''}
          shareId={shareid || ''}
        />
      </div>

      <ResizablePanelGroup
        key="sharechat-panel-group"
        direction="horizontal"
        className="w-full gap-1 rounded-lg bg-transparent"
      >
        {/* Main chat area */}
        <ResizablePanel
          id="chat-panel"
          defaultSize={50}
          minSize={40}
          maxSize={70}
        >
          <div
            className={cn(
              'scrollbar flex h-full w-full justify-center overflow-x-hidden rounded-md bg-background-main px-4 py-3',
              !getCurrentUser()?.token && 'h-full w-full px-8 md:px-0',
              showPdfViewer && '2xl:px-[100px]',
            )}
            ref={chatRef}
          >
            <div className="flex h-full w-full max-w-[40rem] flex-col gap-8">
              {chatHistory.length > 0 &&
                (() => {
                  // group to pairs (user + assistant)
                  const messagePairs: Array<typeof chatHistory> = [];
                  for (let i = 0; i < chatHistory.length; i += 2) {
                    const pair = chatHistory.slice(i, i + 2);
                    messagePairs.push(pair);
                  }

                  const totalPairs = totalMessagePairs;
                  const visibleCount = messagePairs.length;

                  return (
                    <>
                      {hasNextPage && !isFetchingNextPage ? (
                        <div ref={topRef} />
                      ) : null}

                      {isFetchingNextPage && (
                        <div className="flex justify-center py-4">
                          <AnimatedLoader
                            className="text-text-paragraph"
                            height={20}
                            width={20}
                          />
                        </div>
                      )}

                      {messagePairs.map((pair, pairIndex) => (
                        <div
                          key={`pair-${pairIndex}`}
                          className={cn(
                            'space-y-6 p-[8px] transition-all duration-1000',
                            highlightedMessagePairIndex ===
                              totalPairs - visibleCount + pairIndex &&
                              'bg-[rgba(255,52,52,0.03)] shadow-[0_4px_20px_rgba(255,52,52,0.25)]',
                          )}
                          ref={(el) => {
                            messageRefs.current[
                              totalPairs - visibleCount + pairIndex
                            ] = el;
                          }}
                        >
                          {pair.map((message, messageIndex) => {
                            const globalIndex = pairIndex * 2 + messageIndex;
                            return (
                              <div
                                key={message._id}
                                ref={
                                  globalIndex === chatHistory.length - 1
                                    ? bottomRef
                                    : null
                                }
                              >
                                {message.role === 'user' ? (
                                  <div>
                                    {isLoading ? (
                                      <AnimatedLoader className="text-text-paragraph" />
                                    ) : (
                                      <UserChat
                                        isLoading={isLoading}
                                        message={message.content}
                                        key={message._id}
                                        id={message._id}
                                        file={
                                          message.files &&
                                          message.files.length > 0 &&
                                          message.files[0]
                                            ? [
                                                {
                                                  ...message.files[0],
                                                  status: 'Done',
                                                } as FileItem,
                                              ]
                                            : undefined
                                        }
                                      />
                                    )}
                                  </div>
                                ) : (
                                  <BotChat
                                    id={message._id}
                                    message={message.content}
                                    key={message._id}
                                    // suggestedReplies={message.suggested_replies}
                                    imageUrl={message.image_url || ''}
                                    imageErrorMsg={message.error_message || ''}
                                    scrapedLinks={
                                      message.scraped_links &&
                                      message.scraped_links.length > 0
                                        ? message.scraped_links
                                        : undefined
                                    }
                                    sourceContent={message.sources}
                                    createdDate={message.date_created}
                                    isShare
                                    onDocumentClick={(documentId) => {
                                      setSelectedDocumentId(documentId);
                                      setShowWorknoteSidebar(true);
                                    }}
                                    selectedDocumentId={selectedDocumentId}
                                  />
                                )}
                                {/* <ChatMinimap
                                    messagesCount={chatHistory.length}
                                    currentlyVisibleIndex={currentlyVisibleMessageIndex}
                                    setCurrentlyVisibleMessageIndex={
                                      setCurrentlyVisibleMessageIndex
                                    }
                                    messagePairObserver={messagePairObserver}
                                    messageRefs={messageRefs}
                                    isFetchingChatHistory={isLoading}
                                    chatContainerRef={chatRef}
                                    chatRoomId={chatRoomId || ''}
                                  /> */}
                                <div className="w-full">
                                  {message.is_agent_selected &&
                                    message.agent_name &&
                                    message.agent_name.length > 0 && (
                                      <div className="mb-4 ml-4 w-full md:mb-0 md:ml-0">
                                        <AgentSelected
                                          agentName={
                                            message.agent_name as Array<
                                              string | string[]
                                            >
                                          }
                                        />
                                      </div>
                                    )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </>
                  );
                })()}
              <div className="py-7" />
            </div>

            {openSourceModal && (
              <Modal
                open={openSourceModal}
                className="h-fit w-[35rem] p-4"
                onClose={() => setOpenSourceModal(false)}
                children={
                  <div className="flex flex-col">
                    <Heading className="mb-4 font-semibold" level={6}>
                      Sources
                    </Heading>
                    <div className="grid w-full grid-cols-3 gap-2">
                      {scrapedLinks &&
                        scrapedLinks.map((item, index) => (
                          <Link
                            to={item.links}
                            target="_blank"
                            title={item.title}
                          >
                            <SourceCard>
                              <span className="text-xs leading-normal">
                                {ellipseText(item.title, 25)}
                              </span>
                              <div className="flex items-center justify-start gap-1">
                                <Avatar className="h-4 w-4">
                                  <AvatarImage
                                    asChild
                                    src={`https://www.google.com/s2/favicons?sz=128&domain=${item.source}`}
                                  >
                                    <img
                                      src={`https://www.google.com/s2/favicons?sz=128&domain=${item.source}`}
                                      alt=""
                                    />
                                  </AvatarImage>
                                  <AvatarFallback className="flex w-full items-center justify-center border bg-white">
                                    {getInitials(item.source)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs leading-normal">
                                  {ellipseText(
                                    toTitleCase(item.website_name),
                                    8,
                                  )}{' '}
                                  - {index + 3}
                                </span>
                              </div>
                            </SourceCard>
                          </Link>
                        ))}
                    </div>
                  </div>
                }
              />
            )}

            {!isLoading && (
              <div
                className={cn(
                  'fixed bottom-4 z-[5] w-full max-w-[42.2rem] rounded-lg p-[18px] shadow-shareChat',
                  theme === 'light' ? 'bg-[#F7F7F7]' : 'bg-nav-main',
                  !getCurrentUser()?.token && 'bottom-2',
                )}
              >
                <div className="flex w-full justify-between gap-3">
                  <Button
                    id="continue-chat-button-sharechat"
                    loading={isContinueLoading}
                    disabled={isContinueLoading}
                    className="block w-full duration-300"
                    onClick={() =>
                      handleContinueChat({
                        share_id: shareid as string,
                        chat_room_id: chatHistory[0]?.chat_room_id!,
                      })
                    }
                  >
                    <p className="flex items-center justify-center gap-2">
                      <GrLinkNext />
                      Continue Chat
                    </p>
                  </Button>
                  <Button
                    id="new-chat-button-sharechat"
                    disabled={isContinueLoading}
                    onClick={() => {
                      if (getCurrentUser()?.is_user_verified) {
                        window.location.href = MAIN_ROUTES.HOME;
                      } else {
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: <Login type="new" />,
                          modalClass: 'w-[min(90%,26rem)] overflow',
                        });
                        setIsNewChatClicked(true);
                      }
                    }}
                    className="w-full border-2 border-[#E2E8F0] bg-white text-black shadow-none hover:bg-slate-100"
                  >
                    <p className="flex items-center justify-center gap-2 font-semibold">
                      <GrAdd /> New Chat
                    </p>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ResizablePanel>

        <ResizableHandle
          id="resizable-handle-worknote"
          withHandle
          style={{ display: showWorknoteSidebar ? 'flex' : 'none' }}
        />

        {/* Worknote Sidebar */}
        {showWorknoteSidebar && (
          <ResizablePanel
            id="worknote-panel"
            defaultSize={50}
            minSize={30}
            maxSize={60}
            order={2}
          >
            <ShareChatWorknoteSidebar
              chatHistory={chatHistory}
              isOpen={showWorknoteSidebar}
              onClose={() => setShowWorknoteSidebar(false)}
              selectedDocumentId={selectedDocumentId}
              onDocumentSelect={setSelectedDocumentId}
            />
          </ResizablePanel>
        )}
      </ResizablePanelGroup>
    </div>
  );
};

export default ShareChat;
