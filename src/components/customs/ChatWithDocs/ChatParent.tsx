/* eslint-disable no-underscore-dangle */
import TranscriptChat from '@/components/customs/Chat/TranscriptChat';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import ChatIconSection from '@/components/customs/Navigation/ChatIconSection';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import AgentSidebar from '@/components/customs/Sidebar/AgentSidebar';
import FilesSidebar from '@/components/customs/Sidebar/FilesSidebar/FilesSidebar';
import TranscriptNotes from '@/components/customs/Sidebar/NotesSidebar/NotesSidebar';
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
import { useEffect } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useTimer } from 'react-timer-hook';
import ChatWithDocsRooms from './ChatWithDocsRooms';
import ChatWithDocumentChatrooms from './ChatWithDocumentChatrooms';
import ChatWithDocumentHeader from './ChatWithDocumentHeader';

const ChatParent = () => {
  const [searchParams] = useSearchParams();
  const fileIdFromParams = searchParams.get('fileId');
  const chatroomIdFromParams = searchParams.get('rid');

  const {
    showPdfViewer,
    showDocumentChat,
    showFilesSidebar,
    showAgentSidebar,
    setShowPdfViewer,
    setActivePdfID,
    setIsReferenceClicked,
    setShowDocumentChat,
    setShowActivitySidebar,
    showMakeWithAiContent,
    activeIcon,
    setActiveIcon,
  } = useMainStore([
    'showPdfViewer',
    'showDocumentChat',
    'showFilesSidebar',
    'showAgentSidebar',
    'setShowPdfViewer',
    'setActivePdfID',
    'setIsReferenceClicked',
    'setShowDocumentChat',
    'setShowActivitySidebar',
    'showMakeWithAiContent',
    'activeIcon',
    'setActiveIcon',
  ]);
  const { showNotes, isNotesClicked } = transcribeStore([
    'showNotes',
    'isNotesClicked',
  ]);
  const { setFileTranslatedData } = useTranslatedStore([
    'setFileTranslatedData',
  ]);
  const { getUrlQuery, getURL } = bebotUploadService();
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
  const isInMakeWithAi = pathname.includes('makewithai');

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
          setShowPdfViewer(true);
          setActiveIcon(['pdf', 'files']);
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
      return 35;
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
        'order-2 bg-nav-main rounded-lg',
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

  // toggle resize handle
  const showResizeHandle = isInChat
    ? showPdfViewer && !(showNotes || showFilesSidebar || showAgentSidebar)
    : showMakeWithAiContent &&
      ((showPdfViewer && !showDocumentChat) ||
        (showNotes && isNotesClicked) ||
        (showDocumentChat && chatroomIdFromParams));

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

  // useEffect(() => {
  //   if (
  //     !showActivitySidebar &&
  //     isInChat &&
  //     !showPdfViewer &&
  //     !showAgentSidebar &&
  //     !showFilesSidebar &&
  //     !showNotes
  //   ) {
  //     setShowActivitySidebar(true);
  //   }
  // }, [showPdfViewer, showAgentSidebar, showNotes, showFilesSidebar]);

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
      <div className="h-full w-full max-w-[calc(100vw-64px)]">
        <div className="flex items-center justify-between w-full select-none bg-nav-main text-text-paragraph h-14">
          <ChatWithDocumentHeader
            chatRoomData={chatRoomData}
            chatRoomRefetch={chatRoomRefetch}
          />
          <ChatIconSection tooltipView="bottom" className="flex" />
        </div>

        <div className="justify-between flex-1 w-full h-full">
          <ResizablePanelGroup
            id="resizable-panel-chatdocs"
            direction="horizontal"
            className="w-full overflow-x-hidden flex"
          >
            {/* Spacer */}
            <div
              className={cn(
                'order-last',
                showResizeHandle && !chatroomIdFromParams && 'order-1',
                !showResizeHandle && showPdfViewer && 'mx-1',
              )}
            />

            <ResizablePanel
              id="chat-panel"
              minSize={50}
              className={cn(
                'overflow-x-hidden rounded-lg',
                !isInChat && !isInMakeWithAi && 'pr-2',
                showDocumentChat && !isInChat && 'pr-0',
              )}
              order={1}
            >
              <ChatWithDocsRooms />
            </ResizablePanel>

            {showResizeHandle && (
              <ResizableHandle
                id="resizable-handle-chatdocs"
                withHandle
                className="bg-nav-main"
              />
            )}

            {activeIcon.includes('pdf') && (
              <AnimatePresence mode="popLayout">
                {!isPortrait ? (
                  panelContent()
                ) : (
                  <div className="bg-nav-main rounded-lg">{panelContent()}</div>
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
                        'w-full right-auto relative',
                        (isPortrait || !isDesktopView) &&
                          'absolute z-10 right-0',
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
                      'w-[350px] right-auto relative order-last',
                      (isPortrait || !isDesktopView) && 'absolute z-10 right-0',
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
                    className={cn('order-last', showPdfViewer && 'order-2')}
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
                      className="w-full"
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
                      'w-[392px] order-last',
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

            <AgentSidebar
              width="350px"
              parentClassname={cn('order-last', !isInChat && 'order-2')}
            />

            {chatRoomData && (
              <FilesSidebar
                fileSidebarData={chatRoomData.pages[0]}
                refetch={chatRoomRefetch}
                parentClassname={cn(
                  'order-last w-[350px]',
                  !isInChat && 'order-2',
                )}
              />
            )}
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
          <AlertDialogFooter className="flex !justify-between items-center">
            <p className="text-xxs text-text-paragraph/80 italic">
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
