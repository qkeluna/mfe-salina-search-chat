/* eslint-disable no-underscore-dangle */
import TranscriptChat from '@/components/customs/Chat/TranscriptChat';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import ChatIconSection from '@/components/customs/Navigation/ChatIconSection';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import FilesSidebar from '@/components/customs/Sidebar/FilesSidebar/FilesSidebar';
import TranscriptNotes from '@/components/customs/Sidebar/NotesSidebar/NotesSidebar';
import ViewWorknoteListSidebar from '@/components/customs/Sidebar/Worknote/ViewWorknoteListSidebar';
import WorkNoteSidebar from '@/components/customs/Sidebar/Worknote/WorkNoteSidebar';
import ChatroomProvider from '@/components/customs/Wrappers/ChatroomProvider';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import useGetChatrooms from '@/hooks/useGetChatrooms';
import useMediaQuery from '@/hooks/useMediaQuery';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
import { cn } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useTimer } from 'react-timer-hook';
import ChatWithDocsRooms from './ChatWithDocsRooms';
import ChatWithDocumentChatrooms from './ChatWithDocumentChatrooms';

const ChatParent = () => {
  const [searchParams] = useSearchParams();
  const fileIdFromParams = searchParams.get('fileId');
  const chatroomIdFromParams = searchParams.get('rid');

  const {
    showPdfViewer,
    showDocumentChat,
    setShowPdfViewer,
    setActivePdfID,
    setIsReferenceClicked,
    setShowDocumentChat,
    setShowActivitySidebar,
    activeIcon,
    setActiveIcon,
    showWorkNoteSidebar,
    setShowWorkNoteSidebar,
  } = useMainStore([
    'showPdfViewer',
    'showDocumentChat',
    'setShowPdfViewer',
    'setActivePdfID',
    'setIsReferenceClicked',
    'setShowDocumentChat',
    'setShowActivitySidebar',
    'activeIcon',
    'setActiveIcon',
    'showWorkNoteSidebar',
    'setShowWorkNoteSidebar',
  ]);
  const { isNotesClicked } = transcribeStore(['isNotesClicked']);
  const { setFileTranslatedData } = useTranslatedStore([
    'setFileTranslatedData',
  ]);
  const { getUrlQuery, getURL } = bebotUploadService();
  const { getChatHistory } = chatHistoryService();
  const {
    isBotTyping,
    isUploadingFile,
    isError,
    fileUploadError,
    openRedirectModal,
    setOpenRedirectModal,
  } = useChatStore([
    'isBotTyping',
    'isUploadingFile',
    'isError',
    'fileUploadError',
    'openRedirectModal',
    'setOpenRedirectModal',
  ]);
  const { setRefetch: setRefetchChatroom } = useChatDashboardStore();
  const { setShowPip } = videoPlayerStore(['setShowPip']);

  const { pathname } = useLocation();
  const isInChat = pathname.includes('document/chat');

  const {
    chatRoomData,
    chatRoomMemo,
    fetchNextPage,
    hasNextPage,
    isLoadingChatroom,
    isRefetching,
    getNextPageNumber,
    refetch: chatRoomRefetch,
    setSort,
    isFetchingNextPage,
    sort,
    isErrorChatHistory,
  } = useGetChatrooms();

  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const { apiResponse } = getUrlQuery({
    payload: { file_id: fileIdFromParams! },
  });

  // Fetch chat history for worknote list
  const { data: chatHistoryData } = getChatHistory({
    payload: {
      chat_room_id: chatroomIdFromParams!,
      page: 1,
      limit: 10,
    },
    enabled: !!chatroomIdFromParams && activeIcon.includes('viewworknote'),
    retry: 1,
  });

  // Memoize chat history for ViewWorknoteListSidebar
  const chatHistoryForWorknotes = useMemo(() => {
    if (chatHistoryData) {
      return chatHistoryData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatHistoryData]);

  const { mutateAsync: getUrlMutation } = useMutation(getURL);

  const getLanguageLabel = (language_code: string) => {
    const language = languageOptionsDocs.find(
      (option) => option.value === language_code,
    );
    return language ? language.label : '';
  };

  const handleShowPdfViewer = (id: string | null) => {
    if (!id) return;

    const params = {
      file_id: id,
    };

    getUrlMutation(params, {
      onSuccess: (res: any) => {
        if (res.data.length >= 1) {
          const { translations } = res.data[0];

          const translatedData = translations.map(
            (translation: { language_code: string }) => ({
              language: getLanguageLabel(translation.language_code),
              language_code: translation.language_code,
            }),
          );

          setFileTranslatedData(translatedData);
          setActivePdfID({ file: res.data[0], page: 1 });
        } else {
          setActivePdfID({ file: apiResponse?.data[0], page: 1 });
        }

        if (isInChat && !isBotTyping) {
          // setShowPdfViewer(true);
          // setActiveIcon(['pdf', 'chat']);
          setShowActivitySidebar(false);
        }
      },
      onError: () => {
        setShowPdfViewer(false);
      },
    });
  };

  const resizablePanelWidth = ({
    sizeContainer,
  }: {
    sizeContainer: 'max' | 'min';
  }): number => {
    if (sizeContainer === 'min') {
      return 36;
    }

    if (sizeContainer === 'max') {
      return 80;
    }
    return 30;
  };

  const panelContent = () => (
    <ResizablePanel
      id="sidebar-panel"
      className={cn(
        'order-2 rounded-lg bg-nav-main',
        !isInChat && showDocumentChat && 'order-last',
      )}
      defaultSize={resizablePanelWidth({ sizeContainer: 'min' })}
      minSize={resizablePanelWidth({ sizeContainer: 'min' })}
      maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
      order={!isInChat && showDocumentChat ? 3 : 2}
    >
      <PdfViewer width="w-full" />
    </ResizablePanel>
  );

  // 15 seconds expiration timer
  const getExpiryTimestamp = () => {
    const time = new Date();
    time.setSeconds(time.getSeconds() + 15);
    return time;
  };

  const { seconds, restart } = useTimer({
    expiryTimestamp: getExpiryTimestamp(),
    onExpire: () => {
      setOpenRedirectModal(false);
      window.location.replace('/home');
    },
    autoStart: false,
  });

  const hasDocumentBlocks = chatRoomData?.pages?.[0]?.data?.some(
    (message: any) =>
      message.content?.includes('```document') || message.worknote_id,
  );

  const shouldShowWorknoteSidebar = () => {
    return (
      isInChat &&
      ((hasDocumentBlocks && (isBotTyping || !showWorkNoteSidebar)) ||
        activeIcon.includes('worknote'))
    );
  };

  useEffect(() => {
    if (openRedirectModal) {
      restart(getExpiryTimestamp());
    }
  }, [openRedirectModal]);

  useEffect(() => {
    setRefetchChatroom(chatRoomRefetch);
  }, []);

  useEffect(() => {
    if (!fileIdFromParams) return;

    if (!isBotTyping) {
      if (fileIdFromParams) {
        chatRoomRefetch();
        setShowPip(false);
      }
    }

    if (isInChat) {
      setShowDocumentChat(true);
      setIsReferenceClicked(false);
    }

    handleShowPdfViewer(fileIdFromParams);
  }, [fileIdFromParams, isUploadingFile, isError]);

  if (isErrorChatHistory || !fileIdFromParams) {
    return <ErrorPage />;
  }

  return (
    <ChatroomProvider
      isLoadingChatroom={isLoadingChatroom}
      chatRoomMemo={chatRoomMemo}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
      chatRoomRefetch={chatRoomRefetch}
      setSort={setSort}
      sort={sort}
      isRefetching={isRefetching}
      isFetchingNextPage={isFetchingNextPage}
      getNextPageNumber={getNextPageNumber}
    >
      <div className="h-full w-full">
        <div className="h-full w-full flex-1 justify-between">
          <ResizablePanelGroup
            id="resizable-panel-chatdocs"
            direction="horizontal"
            className="flex h-full w-full gap-1 overflow-x-hidden bg-nav-main"
          >
            <ResizablePanel
              id="chat-panel"
              minSize={50}
              className={cn(
                'h-full overflow-x-hidden rounded-lg',
                showDocumentChat && !isInChat && 'pr-0',
              )}
              order={1}
            >
              <ChatWithDocsRooms
                chatRoomData={chatRoomData}
                chatRoomRefetch={chatRoomRefetch}
              />
            </ResizablePanel>

            {activeIcon.includes('pdf') && activeIcon.length <= 2 && (
              <ResizableHandle
                id="resizable-handle-chatdocs"
                withHandle
                className="bg-nav-main"
                handleParentClassName="w-2"
              />
            )}

            {activeIcon.includes('pdf') && (
              <AnimatePresence mode="popLayout">
                {!isPortrait ? (
                  panelContent()
                ) : (
                  <div className="rounded-lg bg-nav-main">{panelContent()}</div>
                )}
              </AnimatePresence>
            )}

            {activeIcon.includes('notes') && (
              <AnimatePresence mode="popLayout">
                {isNotesClicked ? (
                  <ResizablePanel
                    className={cn('order-last', !isInChat && 'order-2')}
                    defaultSize={resizablePanelWidth({
                      sizeContainer: 'min',
                    })}
                    minSize={resizablePanelWidth({
                      sizeContainer: 'min',
                    })}
                    maxSize={resizablePanelWidth({
                      sizeContainer: 'max',
                    })}
                    order={3}
                  >
                    <motion.div
                      className={cn(
                        'relative right-auto h-full w-full',
                        (isPortrait || !isDesktopView) &&
                          'absolute right-0 z-10',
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
                      <TranscriptNotes />
                    </motion.div>
                  </ResizablePanel>
                ) : (
                  <motion.div
                    className={cn(
                      'relative right-auto order-last h-full w-[392px]',
                      (isPortrait || !isDesktopView) && 'absolute right-0 z-10',
                      !isInChat && 'order-2',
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
                    <TranscriptNotes />
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {!isInChat && activeIcon.includes('chat') && (
              <AnimatePresence mode="popLayout">
                {chatroomIdFromParams ? (
                  <ResizablePanel
                    className={cn(
                      'order-last overflow-hidden',
                      showPdfViewer && 'order-2',
                    )}
                    defaultSize={resizablePanelWidth({
                      sizeContainer: 'min',
                    })}
                    minSize={resizablePanelWidth({
                      sizeContainer: 'min',
                    })}
                    maxSize={resizablePanelWidth({
                      sizeContainer: 'max',
                    })}
                    order={2}
                  >
                    <motion.div
                      className="h-full w-full rounded-lg"
                      initial={{ opacity: 0, x: '100%' }}
                      animate={{ opacity: 1, x: '0%' }}
                      exit={{ opacity: 0, x: '100%' }}
                      transition={{ duration: 0.5, type: 'spring' }}
                    >
                      <TranscriptChat />
                    </motion.div>
                  </ResizablePanel>
                ) : (
                  <motion.div
                    className={cn(
                      'order-last w-[392px]',
                      showPdfViewer && 'order-2',
                    )}
                    initial={{ opacity: 0, x: '100%' }}
                    animate={{ opacity: 1, x: '0%' }}
                    exit={{ opacity: 0, x: '100%' }}
                    transition={{ duration: 0.5, type: 'spring' }}
                  >
                    <ChatWithDocumentChatrooms />
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Add worknote sidebar - show when worknote icon is active OR when in document/chat with worknote blocks */}
            {(activeIcon.includes('worknote') ||
              shouldShowWorknoteSidebar()) && (
              <>
                <ResizableHandle id="resizable-handle-worknote" withHandle />
                <ResizablePanel
                  defaultSize={40}
                  minSize={30}
                  maxSize={40}
                  order={3}
                >
                  <WorkNoteSidebar
                    onClose={() => {
                      setShowWorkNoteSidebar(false);
                      setActiveIcon(
                        activeIcon.filter((icon) => icon !== 'worknote'),
                      );
                    }}
                  />
                </ResizablePanel>
              </>
            )}

            {/* Add view worknote list sidebar - only for non-chat document views (Translate, Make with Salina) */}
            {activeIcon.includes('viewworknote') && !isInChat && (
              <>
                <ResizableHandle
                  id="resizable-handle-viewworknote"
                  withHandle
                />
                <ResizablePanel
                  defaultSize={40}
                  minSize={30}
                  maxSize={40}
                  order={3}
                >
                  <motion.div
                    className="h-full w-full"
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
                    <ViewWorknoteListSidebar
                      chatHistory={chatHistoryForWorknotes}
                    />
                  </motion.div>
                </ResizablePanel>
              </>
            )}

            {/* <AgentSidebar
              width="350px"
              parentClassname={cn('order-last', !isInChat && 'order-2')}
            /> */}

            {chatRoomData && (
              <FilesSidebar
                fileSidebarData={chatRoomData.pages[0]}
                refetch={chatRoomRefetch}
                parentClassname={cn(
                  'order-last w-[392px]',
                  !isInChat && 'order-2',
                )}
              />
            )}

            <div className="order-last h-full flex-shrink-0 rounded-lg bg-background-main p-2 pt-3">
              <ChatIconSection />
            </div>
          </ResizablePanelGroup>
        </div>
      </div>

      <AlertDialog open={openRedirectModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              Failed to Upload File
            </AlertDialogTitle>
            <AlertDialogDescription className="text-text-paragraph/80">
              {fileUploadError}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex items-center !justify-between">
            <p className="text-xxs italic text-text-paragraph/80">
              Redirecting in {seconds} {seconds === 1 ? 'second' : 'seconds'}
            </p>

            <AlertDialogAction
              onClick={() => {
                setOpenRedirectModal(false);
                window.location.replace('/home');
              }}
            >
              Back to homepage
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ChatroomProvider>
  );
};

export default ChatParent;
