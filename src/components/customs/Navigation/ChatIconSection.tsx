/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
import Icon from '@/assets/icons/Icon';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { TooltipWrapper } from '../Wrappers';

interface IContainer {
  icon: React.ReactNode;
  type: string;
  isFor: string;
  disabled?: boolean;
  hidden?: boolean;
  active?: boolean;
}

interface ChatIconSectionProps {
  onCloseDocumentSidebar?: () => void; // Add prop to close document sidebar
}

const ChatIconSection = ({
  onCloseDocumentSidebar,
}: ChatIconSectionProps = {}) => {
  const {
    // disableAgentSidebar,
    hasFiles,
    activeIcon,
    setActiveIcon,
    toggleActiveIcon,
  } = useMainStore([
    // 'disableAgentSidebar',
    'hasFiles',
    'activeIcon',
    'setActiveIcon',
    'toggleActiveIcon',
  ]);

  const { videoLink, setShowNotes } = transcribeStore([
    'videoLink',
    'showNotes',
    'setShowNotes',
  ]);
  const {
    isBotTyping,
    isUploadingFile,
    isError,
    setHasUserClosedWorknoteSidebar,
  } = useChatStore([
    'isBotTyping',
    'isUploadingFile',
    'isError',
    'setHasUserClosedWorknoteSidebar',
  ]);

  const { uploadToApp } = useUploadStore();
  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const { isAnyWorknoteEditing } = useWorknoteUI();
  const { toast } = useToast();
  const isInChatRoute =
    pathname === MAIN_ROUTES.CHAT || pathname === MAIN_ROUTES.CHATROOM;
  const isInTranslateAI =
    pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`) ||
    pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.TRANSLATE}`);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  const { theme } = useTheme();

  // ✅ Get chat history to check for worknotes
  const { getChatHistory } = chatHistoryService();
  const currentRoomId = chatroomIdFromParams;

  const { data: chatHistory } = getChatHistory({
    payload: {
      chat_room_id: currentRoomId!,
      page: 1,
      limit: 10,
    },
    enabled: !!currentRoomId,
    retry: 1,
  });

  // ✅ Check if there are any worknotes in the chat history
  const hasWorknotes = useMemo(() => {
    if (!chatHistory) return false;

    const chatHistoryData = chatHistory.pages.flatMap(
      (queryPage) => queryPage.data,
    );

    return chatHistoryData.some((item) => item.worknote_id);
  }, [chatHistory]);

  const VIDEOCONTAINERS: IContainer[] = [
    {
      icon: (
        <Icon.ActivityListIcon
          className={cn(
            'stroke-icon-main text-icon-main',
            activeIcon.includes('activity-tracker') &&
              'stroke-primary-500 text-primary-500',
          )}
        />
      ),
      type: 'activity-tracker',
      isFor: 'Activity Tracker',
      disabled: false,
      hidden: true,
    },
    {
      icon: (
        <Icon.ChatBubbleIcon
          className={cn(
            'stroke-icon-main text-icon-main',
            activeIcon.includes('chat') &&
              'stroke-primary-500 text-primary-500',

            !isInTranslateAI && 'stroke-primary-500 text-primary-500',
          )}
        />
      ),
      type: 'chat',
      isFor: 'Chat',
      disabled:
        !isInDocument ||
        (isInTranslateAI && isBotTyping) ||
        isUploadingFile ||
        uploadToApp.UploadedFiles.length !== 0,
      hidden: !isInTranslateAI,
      active: !isInTranslateAI,
    },
    {
      icon: (
        <Icon.WorkNoteSidebarIcon
          className={cn(
            'h-5 w-5 text-icon-main',
            activeIcon.includes('worknote') && 'text-primary-500',
          )}
        />
      ),
      type: 'worknote',
      isFor: 'Work Notes',
      disabled: isInTranslateAI ? false : !hasWorknotes, // ✅ Always enable in Translate/MakeWithSalina, disable in chat if no worknotes
    },
    {
      icon: (
        <Icon.ViewWorknoteSidebarIcon
          className={cn(
            'h-5 w-5 text-icon-main',
            activeIcon.includes('viewworknote') && 'text-primary-500',
          )}
        />
      ),
      type: 'viewworknote',
      isFor: 'View Work Notes',
      disabled: isInTranslateAI ? false : !hasWorknotes, // ✅ Always enable in Translate/MakeWithSalina, disable in chat if no worknotes
    },
    // Temporarily hidden - uncomment to restore agents module
    // {
    //   icon: (
    //     <Icon.AgentSidebarIcon
    //       className={cn(
    //         'h-5 w-5 text-icon-main',
    //         activeIcon.includes('agents') && 'text-primary-500',
    //       )}
    //     />
    //   ),
    //   type: 'agents',
    //   isFor: 'Agents',
    //   disabled: disableAgentSidebar,
    // },
    {
      icon: (
        <Icon.PictureInPicture
          className={cn(
            'h-5 w-5 text-icon-main',
            activeIcon.includes('pip') &&
              videoLink !== '' &&
              'text-primary-500',
          )}
        />
      ),
      type: 'pip',
      isFor: 'Picture in Picture',
      disabled: videoLink === '',
      hidden: isInDocument && videoLink === '',
    },
    {
      icon: (
        <Icon.File
          width={20}
          height={20}
          className={cn(
            'text-icon-main',
            activeIcon.includes('pdf') && 'text-[#E05044]',
          )}
        />
      ),
      type: 'pdf',
      isFor: 'File',
      disabled:
        !isInDocument ||
        (isInTranslateAI && isBotTyping) ||
        isUploadingFile ||
        isError ||
        uploadToApp.UploadedFiles.length !== 0,
      hidden: !isInDocument,
    },
    {
      icon: (
        <Icon.Note
          className={cn(
            'h-5 w-5 text-icon-main',
            activeIcon.includes('notes') && 'text-primary-500',
          )}
        />
      ),
      type: 'notes',
      isFor: 'Notes',
      disabled:
        (isInTranslateAI && isBotTyping) ||
        isUploadingFile ||
        uploadToApp.UploadedFiles.length !== 0,
      hidden: !isInDocument && !isInChatRoute,
    },
    {
      icon: (
        <Icon.Folder2
          className={cn(
            'h-5 w-5 text-icon-main',
            activeIcon.includes('files') && 'text-primary-500',
          )}
        />
      ),
      disabled:
        !hasFiles ||
        (isInTranslateAI && isBotTyping) ||
        isUploadingFile ||
        uploadToApp.UploadedFiles.length !== 0,
      type: 'files',
      isFor: 'Files',
      hidden: isInDocument && !chatroomIdFromParams,
    },
  ];

  // Initialize active icons on document load
  useEffect(() => {
    if (isInDocument && !isInTranslateAI) {
      setActiveIcon(['chat']);
    } else if (isInDocument && isInTranslateAI) {
      setActiveIcon(['pdf']);
    } else {
      setActiveIcon(['chat']);
    }
  }, [isInDocument, isInTranslateAI, setActiveIcon]);

  return (
    <div
      className={cn(
        'mt-3 flex h-full w-full flex-1 cursor-default flex-col items-center justify-between gap-4',
        !isInChatRoute && !isInDocument && 'hidden',
      )}
    >
      <div className={cn('flex w-full flex-1 flex-col items-center gap-2')}>
        {VIDEOCONTAINERS.map((item, index) => {
          return (
            <TooltipWrapper
              key={`${item.isFor}-tooltip-wrapper`}
              content={item.isFor}
              side="right"
              tooltipContentProps={{
                sideOffset: 5,
              }}
            >
              <div
                id={`${item.isFor}-button-sidebar`}
                className={cn(
                  'flex cursor-pointer items-center gap-2 p-[.1rem]',
                  item.disabled && 'pointer-events-none opacity-50',
                  activeIcon.includes(item.type) &&
                    !isInDocument &&
                    'rounded-md bg-hover-icon',
                  activeIcon.includes(item.type) &&
                    isInDocument &&
                    'rounded-md bg-[#F9DCDA] hover:bg-[#F9DCDA]',
                  activeIcon.includes(item.type) &&
                    isInDocument &&
                    theme === 'dark' &&
                    'bg-card-main hover:bg-card-main',
                  item.hidden && 'hidden',
                  item.disabled && 'cursor-default',
                )}
                key={item.isFor}
                onClick={() => {
                  // Prevent icon switching when WorkNote is in editing mode
                  if (isAnyWorknoteEditing) {
                    toast({
                      title: 'Exit Edit Mode',
                      description:
                        'Save your changes or cancel to exit edit mode before switching views.',
                      variant: 'destructive',
                      duration: 3000,
                    });
                    return;
                  }

                  // ✅ When switching to a different icon (not notes), close notes
                  if (item.type !== 'notes' && activeIcon.includes('notes')) {
                    setShowNotes(false);
                  }

                  // ✅ When switching to a different icon, close document sidebar
                  if (onCloseDocumentSidebar) {
                    onCloseDocumentSidebar();
                  }

                  // Handle notes separately since it uses transcribeStore
                  if (item.type === 'notes') {
                    const isNotesActive = activeIcon.includes('notes');
                    setShowNotes(!isNotesActive);
                  }

                  // Handle worknote icon specifically
                  if (item.type === 'worknote') {
                    if (activeIcon.includes('worknote')) {
                      // Closing worknote - set hasUserClosedWorknoteSidebar to true
                      setHasUserClosedWorknoteSidebar(true);
                    } else {
                      // Opening worknote - reset hasUserClosedWorknoteSidebar to false
                      setHasUserClosedWorknoteSidebar(false);
                    }
                  }

                  toggleActiveIcon({
                    value: item.type,
                    pathname,
                  });
                }}
              >
                <div
                  className={cn(
                    'p-1',
                    index === 0 && 'rounded-full bg-background-main',
                  )}
                >
                  {item.icon}
                </div>
              </div>
            </TooltipWrapper>
          );
        })}
      </div>
    </div>
  );
};

export default ChatIconSection;
