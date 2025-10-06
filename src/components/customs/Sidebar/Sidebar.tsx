/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import Icon from '@/assets/icons/Icon';
import Note from '@/assets/icons/Note';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ModeToggleIcon, ModeToggleItems } from '@/components/ui/mode-toggle';
import { CONFIG } from '@/config/config';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import {
  ProfileSidebarItem,
  ProfileSidebarTriggerButton,
} from './ProfileSidebarItem';

type Props = {
  isSidebarOpen: boolean;
};

function getIndexFromEnd<T>(items: T[], fromLast: number): number {
  return items.length - fromLast;
}

const CustomDropDown = ({
  dropdownTrigger,
  dropdownContent,
}: {
  dropdownTrigger: React.ReactNode;
  dropdownContent: React.ReactNode;
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="w-full focus-visible:outline-none focus-visible:ring-0">
        {dropdownTrigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="p-2">
        {dropdownContent}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const Sidebar = ({ isSidebarOpen }: Props) => {
  const { user } = useAuthStore();
  const location = useLocation();
  const { pathname } = location;
  const { theme } = useTheme();

  const navigate = useNavigate();

  // Animation variants for staggered entry
  const containerVariants = {
    closed: {
      transition: {
        staggerChildren: 0.05,
        staggerDirection: -1,
      },
    },
    open: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    closed: {
      opacity: 0,
      x: -20,
      transition: {
        duration: 0.2,
        ease: 'easeInOut',
      },
    },
    open: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.3,
        ease: 'easeOut',
      },
    },
  };

  const sidebarItems = [
    {
      key: 'home',
      label: 'New Chat',
      onClick: () => {
        window.location.href = `${window.location.origin}/home`;
      },
      icon: <Icon.PlusWithCircle className="text-icon-main" />,
      route: '/home',
    },
    {
      key: 'chats',
      label: 'Chats',
      onClick: () => {
        window.location.href = `${window.location.origin}/chats`;
      },
      icon: <Icon.ChatBubbleIcon className="stroke-icon-main text-icon-main" />,
      route: MAIN_ROUTES.CHAT_HOMEPAGE,
    },
    {
      key: 'files',
      label: 'Files',
      onClick: () => {
        window.location.href = `${window.location.origin}/files`;
      },
      icon: <Icon.File className="size-5 stroke-icon-main text-icon-main" />,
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
        <Icon.FolderLibrary className="size-5 stroke-icon-main text-icon-main" />
      ),
      disabled: false,
      route: MAIN_ROUTES.PROJECTS.DASHBOARD,
    },
    // Temporarily hidden - uncomment to restore agents module
    // {
    //   key: 'agents',
    //   label: 'Agents',
    //   onClick: () => {
    //     window.location.href = `${window.location.origin}/my-agents`;
    //   },
    //   icon: <Icon.Astronaut className="text-icon-main" />,
    //   route: MAIN_ROUTES.AGENTS,
    // },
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
      key: 'appearance',
      label: `${theme} mode` || 'Appearance',
      tooltipContent: 'Appearance',
      type: 'custom',
      child: {
        dropdownTrigger: <ModeToggleIcon />,
        dropdownContent: <ModeToggleItems />,
      },
      route: '/appearance',
    },

    {
      key: 'feedback',
      label: 'Feedback',
      onClick: () => {
        window.open('https://salinaapp.canny.io', '_blank');
      },
      route: 'https://salinaapp.canny.io',
      icon: <Icon.Feedback className="text-icon-main" />,
    },

    {
      key: 'profile',
      label: user?.username || 'username',
      tooltipContent: 'Profile',
      type: 'custom',
      child: {
        dropdownTrigger: <ProfileSidebarTriggerButton />,
        dropdownContent: <ProfileSidebarItem />,
      },
      route: '/profile',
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
    <motion.div
      className={cn(
        'mt-3 flex h-full w-full flex-1 cursor-default flex-col items-start justify-between gap-4 px-2',
      )}
      variants={containerVariants}
      animate={isSidebarOpen ? 'open' : 'closed'}
    >
      <motion.div
        className={cn('flex w-full flex-1 flex-col gap-2')}
        variants={containerVariants}
        animate={isSidebarOpen ? 'open' : 'closed'}
      >
        {sidebarItems.map((item, index) => {
          return (
            <TooltipWrapper
              key={`${item.key}-tooltip-wrapper`}
              content={item.tooltipContent || item.label}
              side="right"
              tooltipContentProps={{
                sideOffset: 5,
                className: cn(isSidebarOpen && 'hidden'),
              }}
            >
              <div
                id={`${item.key}-button-sidebar`}
                className={cn(
                  'flex cursor-pointer items-center gap-2 p-[.1rem]',
                  item.disabled && 'pointer-events-none opacity-50',
                  isRouteActive(item.route as string) &&
                    'rounded-md bg-hover-icon',
                  index === getIndexFromEnd(sidebarItems, 3) && 'mt-auto',
                  isSidebarOpen && 'rounded-md hover:bg-hover-icon',
                )}
                key={item.key}
                onClick={item?.onClick}
              >
                {item.type === 'custom' ? (
                  <div className="flex w-full items-center gap-3 p-1">
                    <CustomDropDown
                      dropdownTrigger={
                        <p
                          className={cn(
                            'flex w-full items-center gap-2 text-xs font-normal text-icon-main',
                            item.key !== 'profile' && 'capitalize',
                          )}
                        >
                          {item.child.dropdownTrigger}
                          <motion.span
                            className={cn(
                              'ml-1 truncate text-xs font-normal text-icon-main',
                              !isSidebarOpen && 'hidden',
                            )}
                            variants={itemVariants}
                          >
                            {item.label}
                          </motion.span>
                        </p>
                      }
                      dropdownContent={item.child.dropdownContent}
                    />
                  </div>
                ) : (
                  <>
                    <div className="p-1">{item.icon}</div>

                    <motion.span
                      className={cn(
                        'truncate text-xs font-normal text-icon-main',
                        !isSidebarOpen && 'hidden',
                      )}
                      variants={itemVariants}
                    >
                      {item.label}
                    </motion.span>
                  </>
                )}
              </div>
            </TooltipWrapper>
          );
        })}
      </motion.div>

      <div className="hidden w-full">
        <div
          className={cn(
            'flex items-center justify-center',
            isSidebarOpen && 'justify-start',
          )}
        >
          <span
            className={`m-0 truncate text-center text-xxs text-icon-main/40 ${
              isSidebarOpen ? 'mt-0 text-left' : ''
            }`}
          >
            {CONFIG.APP_VERSION}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default Sidebar;
