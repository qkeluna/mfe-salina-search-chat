import Icon from '@/assets/icons/Icon';
import UploadInProgressModal from '@/components/customs/ChatWithDocs/UploadInProgressModal';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { chatLang } from '@/lib/lang/chatLang';
import { IChatRoomResponsePayload } from '@/lib/typings/IBebotChatroom';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useCallback, useEffect, useRef } from 'react';
import { InfiniteData } from 'react-query';
import { NavLink, useLocation } from 'react-router-dom';

interface Props {
  chatRoomData: InfiniteData<IChatRoomResponsePayload> | undefined;
  chatRoomRefetch: () => void;
}

const ChatWithDocumentHeader = ({ chatRoomData, chatRoomRefetch }: Props) => {
  const { state, search, pathname } = useLocation();
  const {
    setShowDocumentChat,
    setShowPdfViewer,
    setShowAgentSidebar,
    setShowFilesSidebar,
    setShowActivitySidebar,
    setDisableAgentSidebar,
    setModalConfig,
  } = useMainStore([
    'setShowDocumentChat',
    'setShowPdfViewer',
    'setShowAgentSidebar',
    'setShowFilesSidebar',
    'setShowActivitySidebar',
    'setDisableAgentSidebar',
    'setModalConfig',
    'setActiveIcon',
  ]);

  const { setShowNotes } = transcribeStore(['setShowNotes']);
  const { uploadToApp } = useUploadStore();
  const { isUploadingFile, isBotTyping, isError } = useChatStore([
    'isUploadingFile',
    'isBotTyping',
    'isError',
  ]);
  const { currentRoomId, isSlowProcessDone, setIsSlowProcessDone } =
    useChatroomStore();

  const { getChatHistory } = chatHistoryService();

  const { data: chatHistory } = getChatHistory({
    payload: {
      chat_room_id: currentRoomId!,
      page: 1,
      limit: 10,
    },
    enabled: !!currentRoomId!,
    retry: 1,
  });

  const pollingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check if a file is currently being uploaded or if the app is in a state where uploads are in progress.
  const isUploading =
    isUploadingFile ||
    uploadToApp.UploadedFiles.length !== 0 ||
    chatRoomData === undefined ||
    chatRoomData?.pages?.[0]?.data?.[0]?.length === 0 ||
    chatRoomData?.pages?.[0]?.data?.[0]?.files?.[0]?.progress_bar < 100 ||
    (chatHistory?.pages?.[0]?.data?.length ?? 0) < 2;

  const handleLinkClick = useCallback((path: string) => {
    if (
      path === MAIN_ROUTES.DOCUMENT.TRANSLATE ||
      path === MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA
    ) {
      setShowPdfViewer(true);
      setShowActivitySidebar(false);
      setShowDocumentChat(false);
      setShowAgentSidebar(false);
      setShowFilesSidebar(false);
      setShowNotes(false);
      setDisableAgentSidebar(true);
      // setActiveIcon(['pdf']);
    }
  }, []);

  // Check if all files have been processed, if not, poll fetching chat room data
  const checkIfSlowProcessDone = useCallback(() => {
    const isAllFilesSlowProcessDone =
      chatRoomData?.pages[0]?.data?.[0]?.files?.every(
        (file) => file.is_slow_process_done,
      );

    if (isAllFilesSlowProcessDone) {
      setIsSlowProcessDone(true);

      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current);
        pollingTimerRef.current = null;
      }
    } else {
      setIsSlowProcessDone(false);

      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current);
      }

      pollingTimerRef.current = setTimeout(() => {
        chatRoomRefetch();
      }, 5000);
    }
  }, [chatRoomData, chatRoomRefetch]);

  useEffect(() => {
    if (chatRoomData?.pages?.[0]?.data?.[0]?.files) {
      checkIfSlowProcessDone();
    }
  }, [chatRoomData, checkIfSlowProcessDone]);

  useEffect(() => {
    return () => {
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`) ||
      pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.TRANSLATE}`)
    ) {
      setDisableAgentSidebar(true);
      setShowDocumentChat(false);
    }
  }, [pathname]);

  return (
    <div className="mb-2 flex h-full items-center gap-4 bg-red-500/0">
      <Button
        variant="ghost"
        icon={<Icon.Back className="mt-1 size-4 text-icon-main" />}
        id="back-button-chatroom"
        className="m-1 w-fit hover:bg-hover-main"
        onClick={() => {
          window.location.href = MAIN_ROUTES.FILES;
        }}
      />

      <div className="flex items-center gap-8">
        {chatLang.links.map((link) => {
          const isDisabled =
            link.disabled ||
            (!pathname.endsWith(link.path) && isBotTyping) ||
            (!pathname.endsWith(link.path) && isUploading) ||
            (!pathname.endsWith(link.path) && isError) ||
            (link.path === 'translate' && !isSlowProcessDone);

          return (
            <HoverCard>
              <HoverCardTrigger>
                <p
                  id={`transcription-header-route-${link.label}`}
                  key={`transcription-header-key-${link.label}`}
                  className={cn(
                    'relative flex h-full items-center whitespace-nowrap text-sm',
                    isDisabled && 'pointer-events-none opacity-50',
                  )}
                >
                  <NavLink
                    end
                    key={`learn-nav-outlet-${link.label}`}
                    className={({ isActive }) => {
                      const active = isActive
                        ? 'z-[50] font-normal text-primary-500 after:absolute after:-bottom-[12px] after:left-[0] after:h-[.1rem] after:w-full after:rounded-full after:bg-primary-500 after:content-[""]'
                        : '';

                      return `${active} block hover:text-accent-main`; // style for active route
                    }}
                    to={`${link.path}${search}`}
                    state={{ ...state }}
                    onClick={(e) => {
                      if (
                        isUploading &&
                        (link.path === 'translate' ||
                          link.path === MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA)
                      ) {
                        e.preventDefault();
                        setModalConfig({
                          modalChildren: (
                            <UploadInProgressModal path={link.label} />
                          ),
                          modalOpen: true,
                          modalClass: 'w-full max-w-[495px]',
                        });

                        setShowActivitySidebar(false);
                        setShowFilesSidebar(false);
                      } else {
                        handleLinkClick(link.path);
                      }
                    }}
                  >
                    {link.path === MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA ? (
                      <span className="flex gap-1">
                        <Icon.MagicWand className="h-4 w-4" />
                        {link.label}
                      </span>
                    ) : (
                      link.label
                    )}
                  </NavLink>
                </p>
              </HoverCardTrigger>
              {link.path === 'translate' && !isSlowProcessDone && (
                <HoverCardContent className="w-fit">
                  {chatLang.upload}
                </HoverCardContent>
              )}
            </HoverCard>
          );
        })}
      </div>
    </div>
  );
};

export default ChatWithDocumentHeader;
