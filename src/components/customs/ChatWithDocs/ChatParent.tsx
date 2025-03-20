/* eslint-disable no-underscore-dangle */
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import useGetChatrooms from '@/hooks/useGetChatrooms';
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import AgentSidebar from '@/components/customs/Sidebar/AgentSidebar';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import ChatIconSection from '@/components/customs/Navigation/ChatIconSection';
import FilesSidebar from '@/components/customs/Sidebar/FilesSidebar/FilesSidebar';
import TranscriptChat from '@/components/customs/Chat/TranscriptChat';
import TranscriptNotes from '@/components/customs/Sidebar/NotesSidebar/NotesSidebar';
import ChatroomProvider from '@/components/customs/Wrappers/ChatroomProvider';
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
    showActivitySidebar,
    setShowPdfViewer,
    setActivePdfID,
    setIsReferenceClicked,
    setShowDocumentChat,
    setShowActivitySidebar,
    showMakeWithAiContent,
  } = useMainStore([
    'showPdfViewer',
    'showDocumentChat',
    'showFilesSidebar',
    'showAgentSidebar',
    'showActivitySidebar',
    'setShowPdfViewer',
    'setActivePdfID',
    'setIsReferenceClicked',
    'setShowDocumentChat',
    'setShowActivitySidebar',
    'showMakeWithAiContent',
  ]);
  const { showNotes, isNotesClicked } = transcribeStore([
    'showNotes',
    'isNotesClicked',
  ]);
  const { setFileTranslatedData } = useTranslatedStore([
    'setFileTranslatedData',
  ]);
  const { getUrlQuery, getURL } = bebotUploadService();
  const { isBotTyping, isUploadingFile, isError } = useChatStore([
    'isBotTyping',
    'isUploadingFile',
    'isError',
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
      className={cn('order-2', !isInChat && showDocumentChat && 'order-last')}
      defaultSize={resizablePanelWidth({ sizeContainer: 'min' })}
      minSize={resizablePanelWidth({ sizeContainer: 'min' })}
      maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
      order={!isInChat && showDocumentChat ? 3 : 2}
    >
      {!isUploadingFile && !isError && <PdfViewer width="w-full" />}
    </ResizablePanel>
  );

  // toggle resize handle
  const showResizeHandle = isInChat
    ? showPdfViewer && !(showNotes || showFilesSidebar || showAgentSidebar)
    : showMakeWithAiContent &&
      ((showPdfViewer && !showDocumentChat) ||
        (showNotes && isNotesClicked) ||
        (showDocumentChat && chatroomIdFromParams));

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

    if (!isUploadingFile && !isError) {
      handleShowPdfViewer(fileIdFromParams);
    } else {
      setShowPdfViewer(false);
    }
  }, [fileIdFromParams, isUploadingFile, isError]);

  useEffect(() => {
    if (
      !showActivitySidebar &&
      isInChat &&
      !showPdfViewer &&
      !showAgentSidebar &&
      !showFilesSidebar &&
      !showNotes
    ) {
      setShowActivitySidebar(true);
    }
  }, [showPdfViewer, showAgentSidebar, showNotes, showFilesSidebar]);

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
        <div className="flex items-center justify-between w-full px-2 border-b select-none bg-background-main text-text-paragraph h-14 border-stroke-card">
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
            <ResizablePanel
              id="chat-panel"
              minSize={50}
              className="overflow-x-hidden"
              order={1}
            >
              <ChatWithDocsRooms />
            </ResizablePanel>

            {showResizeHandle && (
              <ResizableHandle id="resizable-handle-chatdocs" withHandle />
            )}

            {showPdfViewer && (
              <AnimatePresence mode="popLayout">
                {!isPortrait ? panelContent() : <div>{panelContent()}</div>}
              </AnimatePresence>
            )}

            {showNotes && (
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
                        'w-full border-l border-stroke-card right-auto relative',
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
                      'w-[350px] border-l border-stroke-card right-auto relative order-last',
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

            {!isInChat && showDocumentChat && (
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
                      className="w-full border-l border-stroke-card"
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
                      'w-[350px] border-l border-stroke-card order-last',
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
                parentClassname={cn('order-last', !isInChat && 'order-2')}
              />
            )}
          </ResizablePanelGroup>
        </div>
      </div>
    </ChatroomProvider>
  );
};

export default ChatParent;
