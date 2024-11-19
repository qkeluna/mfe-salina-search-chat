/* eslint-disable jsx-a11y/no-static-element-interactions */

import { CONFIG } from '@/config/config';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
// import { BsChatRightDots } from 'react-icons/bs';
// import { IoBookOutline } from 'react-icons/io5';
// import { FiEdit3 } from 'react-icons/fi';
// import { PiFileText } from 'react-icons/pi';
import {
  Astronaut,
  ChatBubbleIcon,
  Connect,
  Feedback,
  Folder,
} from '@/assets/icons';
import Note from '@/assets/icons/Note';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideoStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useLocation, useNavigate } from 'react-router-dom';

type Props = {
  isSidebarOpen: boolean;
};

/* eslint-disable jsx-a11y/click-events-have-key-events */
const Sidebar = ({ isSidebarOpen }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;
  const { resetMainStore, setShowPdfViewer, setActivePdfID } = useMainStore([
    'resetMainStore',
    'setShowPdfViewer',
    'setActivePdfID',
  ]);
  const { reset } = useAppEvents(['reset']);
  const { resetChatWithVideo } = useChatWithVideo();
  const { setIsVideoAttaching } = useChatStore(['setIsVideoAttaching']);
  const { setVideoDetails } = transcribeStore(['setVideoDetails']);
  const { reset: resetChatroom } = useChatroomStore();
  const { resetValues: resetFiles } = useFileStore();

  const sidebarItems = [
    {
      key: 'chats',
      label: 'Chats',
      onClick: () => {
        setVideoDetails(undefined);
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        navigate(MAIN_ROUTES.CHAT_HOMEPAGE);
        setShowPdfViewer(false);
        setActivePdfID(undefined);

        // window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
      },
      icon: <ChatBubbleIcon className="text-icon-main stroke-icon-main" />,
      route: MAIN_ROUTES.CHAT_HOMEPAGE,
    },
    {
      key: 'files',
      label: 'Files',
      onClick: () => {
        setVideoDetails(undefined);
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        // navigate(MAIN_ROUTES.FILES);
        setShowPdfViewer(false);
        setActivePdfID(undefined);

        window.location.href = `${window.location.origin}${MAIN_ROUTES.FILES}`;
      },
      icon: <Folder className="text-icon-main stroke-icon-main" />,
      disabled: false,
      route: MAIN_ROUTES.FILES,
    },
    {
      key: 'agents',
      label: 'Agents',
      onClick: () => {
        setVideoDetails(undefined);
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        // navigate(MAIN_ROUTES.AGENTS.MY_AGENTS);

        window.location.href = `${window.location.origin}${MAIN_ROUTES.AGENTS.MY_AGENTS}`;
      },
      icon: <Astronaut className="text-icon-main" />,
      route: MAIN_ROUTES.AGENTS.MY_AGENTS,
    },
    {
      key: 'notes',
      label: 'Notes',
      onClick: () => {
        setVideoDetails(undefined);
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        // navigate(MAIN_ROUTES.NOTES);

        window.location.href = `${window.location.origin}${MAIN_ROUTES.NOTES}`;
      },
      route: MAIN_ROUTES.NOTES,
      icon: <Note className="w-5 h-5 text-icon-main" />,
    },
    // {
    //   key: 'docs',
    //   label: 'Docs',
    //   onClick: () => {
    //     // window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
    //   },
    //   icon: <PiFileText className="text-xl text-black" />,
    // },
    // {
    //   key: 'post',
    //   label: 'Posts',
    //   onClick: () => {
    //     // window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
    //   },
    //   icon: <FiEdit3 className="text-xl text-black" />,
    // },
  ];

  return (
    <div
      className={`${
        isSidebarOpen ? 'w-full items-start px-4' : 'items-center'
      } flex flex-col justify-between gap-4 mt-3 h-full cursor-default`}
    >
      <div className="flex flex-col items-center w-full">
        {sidebarItems.map((item) => (
          <div
            id={`${item.key}-button-sidebar`}
            className={cn(
              'flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-hover-icon duration-500 p-2 rounded-md w-[54px] my-1',
              item.disabled && 'pointer-events-none opacity-50',
              pathname.includes(item.route) && 'bg-hover-icon',
              isSidebarOpen && 'w-full flex-row justify-start px-4',
            )}
            key={item.key}
            onClick={item.onClick}
          >
            {item.icon}
            <span className="text-xs font-normal text-icon-main">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      <div className="w-full">
        {/* <div className="flex flex-col items-center justify-center w-12 gap-1 p-2 rounded-md cursor-pointer hover:bg-slate-100">
          <a
            className="text-[11.5px]"
            data-canny-link
            href="https://salinaapp.canny.io"
            target="_blank"
            rel="noreferrer"
          >
            <MdOutlineFeedback className="text-2xl" />
            Feedback
          </a>
        </div> */}
        <div
          id="connect-button-sidebar"
          className={cn(
            'flex flex-col items-center justify-center gap-1 cursor-pointer p-2 rounded-md w-[55px] hover:bg-hover-icon duration-500 m-1',
            isSidebarOpen && 'w-full flex-row justify-start px-4',
            'hidden',
          )}
          key="connect"
          onClick={() => navigate(MAIN_ROUTES.CONNECT)}
        >
          <Connect />
          <span className="text-xs text-icon-main">Connect</span>
        </div>
        <div
          id="credits-button-sidebar"
          className={cn(
            'flex flex-col items-center justify-center gap-1 cursor-pointer p-2 rounded-md w-[55px] hover:bg-hover-icon duration-500 m-1',
            isSidebarOpen && 'w-full flex-row justify-start px-4',
          )}
          key="credits"
          onClick={() => window.open('https://salinaapp.canny.io', '_blank')}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                className={cn(
                  'flex flex-col items-center justify-center gap-1',
                  isSidebarOpen && 'flex-row justify-start',
                )}
              >
                <Feedback className="text-icon-main" />
                <span className="text-xs font-normal text-icon-main">
                  Feedback
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Give Feedback</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {/* <div
          className="flex flex-col items-center justify-center w-12 gap-1 p-2 rounded-md cursor-pointer hover:bg-slate-100"
          key="credits"
          onClick={() => {
            navigate(MAIN_ROUTES.CREDITS);
          }}
        >
          <AiOutlineDollar className="text-2xl" />
          <span className="text-xs font-medium">Credits</span>
        </div>
        <div
          className="flex flex-col items-center justify-center w-12 gap-1 p-2 rounded-md cursor-pointer hover:bg-slate-100"
          key="settings"
          onClick={() => {
            navigate(MAIN_ROUTES.ACCOUNT_SETTINGS);
          }}
        >
          <AiOutlineSetting className="text-2xl" />
          <span className="text-xs font-medium">Settings</span>
        </div> */}
        <div
          className={cn(
            'flex justify-center items-center',
            isSidebarOpen && 'justify-start mx-6',
          )}
        >
          <span
            className={`text-xxs text-center text-icon-main/40 m-0 mt-4 ${
              isSidebarOpen ? 'mt-2' : 'mt-4'
            }`}
            // className={cn(
            //   'text-xxs text-center text-black/40 m-0 mt-4',
            //   isSidebarOpen && 'mt-2',
            // )}
          >
            {CONFIG.APP_VERSION}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
