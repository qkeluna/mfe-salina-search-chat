/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useEffect } from 'react';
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

const ChatIconSection = () => {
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

  const { videoLink, setShowNotes } = transcribeStore([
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
      hidden: !isInDocument,
      active: !isInTranslateAI,
    },
    {
      icon: (
        <Icon.AgentSidebarIcon
          className={cn(
            'h-5 w-5 text-icon-main',
            activeIcon.includes('agents') && 'text-primary-500',
          )}
        />
      ),
      type: 'agents',
      isFor: 'Agents',
      disabled: disableAgentSidebar,
    },
    {
      icon: (
        <Icon.PictureInPicture
          className={cn(
            'h-5 w-5 text-icon-main',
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
      setActiveIcon(['chat', 'pdf']);
    } else if (isInDocument && isInTranslateAI) {
      setActiveIcon(['pdf']);
    } else {
      setActiveIcon(['chat']);
    }
  }, [isInDocument, isInTranslateAI, setActiveIcon]);

  return (
    // <div
    //   className={cn(
    //     'flex h-full flex-col space-y-3 p-1 py-3',
    //     className,
    //     !isInChatRoute && !isInDocument && 'hidden',
    //   )}
    // >
    //   {VIDEOCONTAINERS.map((container: IContainer) => (
    //     <TooltipProvider key={`${container.type}-key-for-chatwithvidSec`}>
    //       <Tooltip delayDuration={1}>
    //         <TooltipTrigger
    //           className={cn(
    //             '',
    //             container.hidden && 'hidden',
    //             container.disabled && 'cursor-default',
    //           )}
    //         >
    //           <Button
    //             id={`${container.type}-button-${
    //               isInDocument ? 'document' : 'chat'
    //             }`}
    //             disabled={container.disabled || disabled}
    //             onClick={() => {
    //               // Handle notes separately since it uses transcribeStore
    //               if (container.type === 'notes') {
    //                 const isNotesActive = activeIcon.includes('notes');
    //                 setShowNotes(!isNotesActive);
    //               }

    //               toggleActiveIcon({
    //                 value: container.type,
    //                 pathname,
    //               });
    //             }}
    //             icon={container.icon}
    //             variant="ghost"
    //             childClass="gap-0"
    //             className={cn(
    //               'p-0 px-1 hover:bg-hover-main',
    //               activeIcon.includes(container.type) &&
    //                 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
    //               container.active && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
    //             )}
    //           />
    //         </TooltipTrigger>
    //         {!container.disabled && (
    //           <TooltipContent className="capitalize" side={tooltipView}>
    //             <p>Open {container.isFor}</p>
    //           </TooltipContent>
    //         )}
    //       </Tooltip>
    //     </TooltipProvider>
    //   ))}
    // </div>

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
                  item.hidden && 'hidden',
                  item.disabled && 'cursor-default',
                )}
                key={item.isFor}
                onClick={() => {
                  // Handle notes separately since it uses transcribeStore
                  if (item.type === 'notes') {
                    const isNotesActive = activeIcon.includes('notes');
                    setShowNotes(!isNotesActive);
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
