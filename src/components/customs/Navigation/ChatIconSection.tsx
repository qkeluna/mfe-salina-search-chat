/* eslint-disable consistent-return */
import Icon from '@/assets/icons/Icon';
import Button from '@/components/ui/button';
import { cn } from '@/lib/utils';
// import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { ModeToggle } from '@/components/ui/mode-toggle';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

interface IContainer {
  icon: React.ReactNode;
  type: string;
  isFor: string;
  disabled?: boolean;
  hidden?: boolean;
  active?: boolean;
}
interface ChatIconProps {
  className?: string;
  disabled?: boolean;
  tooltipView?: 'top' | 'bottom' | 'left' | 'right';
}

const ChatIconSection = ({
  disabled,
  className,
  tooltipView,
}: ChatIconProps) => {
  const {
    disableAgentSidebar,
    hasFiles,
    activeIcon,
    setActiveIcon,
    toggleActiveIcon,
  } = useMainStore([
    'disableAgentSidebar',
    'hasFiles',
    'activeIcon',
    'setActiveIcon',
    'toggleActiveIcon',
  ]);

  const { setShowNotes } = transcribeStore(['setShowNotes']);

  const { videoLink } = transcribeStore([
    'videoLink',
    'showNotes',
    'setShowNotes',
  ]);
  const { isBotTyping, isUploadingFile, isError } = useChatStore([
    'isBotTyping',
    'isUploadingFile',
    'isError',
  ]);

  const { uploadToApp } = useUploadStore();
  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const isInChatRoute =
    pathname === MAIN_ROUTES.CHAT || pathname === MAIN_ROUTES.CHATROOM;
  const isInTranslateAI =
    pathname.includes('document/makewithai') ||
    pathname.includes('document/translate');

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  const VIDEOCONTAINERS: IContainer[] = [
    {
      icon: (
        <Icon.ActivityListIcon
          className={cn(
            'text-icon-main stroke-icon-main',
            activeIcon.includes('activity-tracker') &&
              'text-primary-500 stroke-primary-500',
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
            'text-icon-main stroke-icon-main ',
            activeIcon.includes('chat') &&
              'text-primary-500 stroke-primary-500',

            !isInTranslateAI && 'text-primary-500 stroke-primary-500',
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
      hidden: !isInDocument,
      active: !isInTranslateAI,
    },
    {
      icon: (
        <Icon.Astronaut
          className={cn(
            'w-5 h-5 text-icon-main',
            activeIcon.includes('agents') && 'text-primary-500',
          )}
        />
      ),
      type: 'agents',
      isFor: 'Agent list',
      disabled: disableAgentSidebar,
    },
    {
      icon: (
        <Icon.PictureInPicture
          className={cn(
            'w-5 h-5 text-icon-main',
            activeIcon.includes('pip') && 'text-primary-500',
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
            'w-5 h-5 text-icon-main',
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
            'w-5 h-5 text-icon-main',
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
      isFor: 'uploaded files',
      hidden: isInDocument && !chatroomIdFromParams,
    },
  ];

  // Initialize active icons on document load
  useEffect(() => {
    if (isInDocument && !isInTranslateAI) {
      setActiveIcon(['chat', 'pdf']);
    } else if (isInDocument && isInTranslateAI) {
      setActiveIcon(['pdf']);
    } else {
      setActiveIcon(['chat']);
    }
  }, [isInDocument, isInTranslateAI, setActiveIcon]);

  return (
    <div
      className={cn('', className, !isInChatRoute && !isInDocument && 'hidden')}
    >
      {VIDEOCONTAINERS.map((container: IContainer) => (
        <TooltipProvider key={`${container.type}-key-for-chatwithvidSec`}>
          <Tooltip delayDuration={1}>
            <TooltipTrigger
              className={cn(
                '',
                container.hidden && 'hidden',
                container.disabled && 'cursor-default',
              )}
            >
              <div className="mx-[.5rem]">
                <Button
                  id={`${container.type}-button-${
                    isInDocument ? 'document' : 'chat'
                  }`}
                  disabled={container.disabled || disabled}
                  onClick={() => {
                    // Handle notes separately since it uses transcribeStore
                    if (container.type === 'notes') {
                      const isNotesActive = activeIcon.includes('notes');
                      setShowNotes(!isNotesActive);
                    }

                    toggleActiveIcon({
                      value: container.type,
                      pathname,
                    });
                  }}
                  icon={container.icon}
                  variant="ghost"
                  childClass="gap-0"
                  className={cn(
                    'p-1 h-7 hover:bg-hover-main',
                    activeIcon.includes(container.type) &&
                      'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
                    container.active && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
                  )}
                />
              </div>
            </TooltipTrigger>
            {!container.disabled && (
              <TooltipContent className="capitalize" side={tooltipView}>
                <p>Open {container.isFor}</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      ))}

      {!isInChatRoute && <ModeToggle />}
    </div>
  );
};

export default ChatIconSection;
