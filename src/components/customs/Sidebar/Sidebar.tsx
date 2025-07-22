/* eslint-disable jsx-a11y/no-static-element-interactions */
import Astronaut from '@/assets/icons/Astronaut';
import ChatBubbleIcon from '@/assets/icons/ChatBubbleIcon';
import Feedback from '@/assets/icons/Feedback';
import File from '@/assets/icons/File';
import FolderLibrary from '@/assets/icons/FolderLibrary';
import Note from '@/assets/icons/Note';
import { CONFIG } from '@/config/config';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useLocation, useNavigate } from 'react-router-dom';
import { TooltipWrapper } from '../Wrappers';

type Props = {
  isSidebarOpen: boolean;
};

/* eslint-disable jsx-a11y/click-events-have-key-events */
const Sidebar = ({ isSidebarOpen }: Props) => {
  const location = useLocation();
  const { pathname } = location;

  const navigate = useNavigate();

  const sidebarItems = [
    {
      key: 'chats',
      label: 'Chats',
      onClick: () => {
        window.location.href = `${window.location.origin}/chats`;
      },
      icon: <ChatBubbleIcon className="text-icon-main stroke-icon-main" />,
      route: MAIN_ROUTES.CHAT_HOMEPAGE,
    },
    {
      key: 'files',
      label: 'Files',
      onClick: () => {
        window.location.href = `${window.location.origin}/files`;
      },
      icon: <File className="size-5 text-icon-main stroke-icon-main" />,
      disabled: false,
      route: MAIN_ROUTES.FILES,
    },
    {
      key: 'projects',
      label: 'Projects',
      onClick: () => {
        navigate(MAIN_ROUTES.PROJECTS.DASHBOARD);
      },
      icon: (
        <FolderLibrary className="size-5 text-icon-main stroke-icon-main" />
      ),
      disabled: false,
      route: MAIN_ROUTES.PROJECTS.DASHBOARD,
    },
    {
      key: 'agents',
      label: 'Agents',
      onClick: () => {
        window.location.href = `${window.location.origin}/my-agents`;
      },
      icon: <Astronaut className="text-icon-main" />,
      route: MAIN_ROUTES.AGENTS.MY_AGENTS,
    },
    {
      key: 'notes',
      label: 'Notes',
      onClick: () => {
        window.location.href = `${window.location.origin}/notes`;
      },
      route: MAIN_ROUTES.NOTES,
      icon: <Note className="size-5 text-icon-main" />,
    },

    {
      key: 'feedback',
      label: 'Feedback',
      onClick: () => {
        window.open('https://salinaapp.canny.io', '_blank');
      },
      route: 'https://salinaapp.canny.io',
      icon: <Feedback className="text-icon-main" />,
    },
  ];

  const isRouteActive = (route: string): boolean => {
    // Handle exact matches and specific nested routes
    if (route === MAIN_ROUTES.CHAT_HOMEPAGE) {
      return (
        pathname === '/chats' ||
        pathname.startsWith('/chats/chat') ||
        pathname.startsWith('/chats/document')
      );
    }

    return pathname === route || pathname.startsWith(`${route}/`);
  };

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-4 mt-3 h-full cursor-default items-center px-2',
        isSidebarOpen && 'w-full items-start px-4',
      )}
    >
      <div className="flex flex-col items-center w-full flex-1 ">
        {sidebarItems.map((item) => (
          <TooltipWrapper
            content={item.label}
            side="right"
            tooltipContentProps={{ sideOffset: 5 }}
          >
            <div
              id={`${item.key}-button-sidebar`}
              className={cn(
                'flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-hover-icon duration-500 p-2 rounded-md my-1',
                item.disabled && 'pointer-events-none opacity-50',
                isRouteActive(item.route) && 'bg-hover-icon',
                isSidebarOpen && 'w-full flex-row justify-start px-4',
                item.key === 'feedback' && 'mt-auto',
              )}
              key={item.key}
              onClick={item.onClick}
            >
              {item.icon}
              <span className="text-xs font-normal text-icon-main hidden">
                {item.label}
              </span>
            </div>
          </TooltipWrapper>
        ))}
      </div>

      <div className="w-full hidden">
        <div
          className={cn(
            'flex justify-center items-center',
            isSidebarOpen && 'justify-start mx-6',
          )}
        >
          <span
            className={`text-xxs text-center text-icon-main/40 m-0 ${
              isSidebarOpen ? 'mt-2' : ''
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
