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
    setActiveIcon,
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
    if (path === 'translate' || path === 'makewithai') {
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
      pathname.includes('document/makewithai') ||
      pathname.includes('document/translate')
    ) {
      setDisableAgentSidebar(true);
      setShowDocumentChat(false);
    }
  }, [pathname]);

  return (
    <div className="flex h-full gap-4 items-center bg-red-500/0 mb-2">
      <Button
        variant="ghost"
        icon={<Icon.Back className="size-4 mt-1" />}
        id="back-button-chatroom"
        className=""
        size="sm"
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
                    'h-full flex items-center relative text-sm whitespace-nowrap',
                    isDisabled && 'pointer-events-none opacity-50',
                  )}
                >
                  <NavLink
                    end
                    key={`learn-nav-outlet-${link.label}`}
                    className={({ isActive }) => {
                      const active = isActive
                        ? 'text-primary-500 after:content-[""] after:w-full after:h-[.1rem] after:bg-primary-500 after:absolute after:-bottom-[12px] after:left-[0] z-[50] after:rounded-full font-normal'
                        : '';

                      return `${active} block hover:text-accent-main`; // style for active route
                    }}
                    to={`${link.path}${search}`}
                    state={{ ...state }}
                    onClick={(e) => {
                      if (
                        isUploading &&
                        (link.path === 'translate' ||
                          link.path === 'makewithai')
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
                    {link.path === 'makewithai' ? (
                      <span className="flex gap-1">
                        <Icon.MagicWand className="w-4 h-4" />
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
