/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  AvatarFallback,
  AvatarImage,
  Avatar as ImageAvatar,
} from '@/components/ui/avatar';
import { ModeToggle } from '@/components/ui/mode-toggle';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { CONFIG } from '@/config/config';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getUserAvatar } from '@/lib/helpers/getUserAvatar';
import { mainLang } from '@/lib/lang/mainLang';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { PlusIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import ChatIconSection from './ChatIconSection';
import ListItem from './ListItem';

type Props = {
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isSidebarOpen: boolean;
};

const NavigationBar = ({ isSidebarOpen, setSidebarOpen }: Props) => {
  const { pathname } = useLocation();
  const {
    setIsInactiveModalOpen,
    resetMainStore,
    setShowPdfViewer,
    setActivePdfID,
  } = useMainStore([
    'setIsInactiveModalOpen',
    'resetMainStore',
    'setShowPdfViewer',
    'setActivePdfID',
  ]);
  const { setVideoDetails } = transcribeStore(['setVideoDetails']);
  const { reset: resetChatroom } = useChatroomStore();
  const { resetValues: resetFiles } = useFileStore();
  const { reset } = useAppEvents(['reset']);
  const { setIsVideoAttaching } = useChatStore(['setIsVideoAttaching']);
  const { user, removeUser, removeSalinaToken, salinaToken } = useAuthStore();
  const { theme } = useTheme();

  const isInChat =
    (pathname.includes('/chat') ||
      pathname.includes('/chats/playground/chatroom')) &&
    !pathname.includes('/agents');

  const imageUrl = useMemo(() => {
    return getUserAvatar(user.profile_image, salinaToken.access_token);
  }, [user.profile_image, salinaToken.access_token]);

  const items = [
    {
      key: '5',
      label: (
        <div className="flex flex-col items-start">
          <div
            className={cn(
              'w-full cursor-pointer rounded-md p-2 hover:bg-slate-100',
              theme !== 'light' && 'hover:bg-card-main',
            )}
          >
            <p className="">Username</p>
            <p className="mt-2 w-[80%] truncate bg-red-500/0 pb-1 text-[.8rem] font-normal">
              {user?.username
                ? ellipseText(user?.username, 15)
                : ellipseText(
                    `${user?.first_name} ${user?.last_name}` || 'username',
                    15,
                  )}
            </p>
          </div>
          <hr className="mx-1 mb-1 w-full border-stroke-card" />
        </div>
      ),
    },
    {
      key: '2',
      label: 'Account Settings',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
      },
    },
    {
      key: '6',
      label: 'Credits',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        window.location.href = MAIN_ROUTES.CREDITS;
      },
    },
    {
      key: '3',
      label: 'Release Notes',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        window.location.href = MAIN_ROUTES.RELEASE_NOTES;
      },
    },
    {
      key: '7',
      label: 'Terms of Service',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        window.location.href = MAIN_ROUTES.TERMS_OF_SERVICE;
      },
    },
    {
      key: '8',
      label: 'Privacy Policy',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        window.location.href = MAIN_ROUTES.PRIVACY_POLICY;
      },
    },
    {
      key: '4',
      label: (
        <div className="flex flex-col items-start">
          <hr className="m-1 w-full border-stroke-card" />
          <span
            className={cn(
              'w-full cursor-pointer rounded-md p-2 hover:bg-slate-100',
              theme !== 'light' && 'hover:bg-card-main',
            )}
          >
            Logout
          </span>
        </div>
      ),
      onClick: () => {
        removeUser();
        removeSalinaToken();
        window.location.href = AUTH_ROUTES.LOGIN;
        window.location.reload();
        setIsInactiveModalOpen(false);
      },
    },
  ];

  return (
    <nav className="flex h-14 w-full select-none items-center justify-between bg-nav-main px-4">
      <div
        className="flex cursor-pointer items-center min-[850px]:hidden"
        onClick={() => setSidebarOpen(!isSidebarOpen)}
      >
        <Icon.Menu className="text-text-main" />
      </div>

      <div className="flex items-center justify-center gap-2">
        <a
          href={MAIN_ROUTES.HOME}
          className="hidden cursor-pointer items-center justify-center min-[850px]:flex"
          aria-label="Salina Logo"
        >
          <Icon.SalinaLogoBeta className="text-text-main" />
        </a>

        <p className="text-center text-xxs text-icon-main/40">
          {CONFIG.APP_VERSION.replace('-alpha', '')}
        </p>
      </div>

      <div className="flex items-center justify-end">
        {isInChat && (
          <div className="mr-8">
            <ChatIconSection />
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button
            id="new-chat-button-navbar"
            variant="secondary"
            childClass="flex !gap-1"
            className="h-8 bg-button-new-chat px-4 py-1 text-xs font-semibold hover:bg-button-new-chat/80"
            size="sm"
            icon={<PlusIcon height={14} width={14} color="white" />}
            onClick={() => {
              resetMainStore();
              reset();
              resetChatroom();
              resetFiles();
              setIsVideoAttaching(false);
              setVideoDetails(undefined);
              setShowPdfViewer(false);
              setActivePdfID(undefined);
              window.location.href = MAIN_ROUTES.HOME;
            }}
          >
            {mainLang.newChatButton}
          </Button>
        </div>

        <NavigationMenu className="z-50 bg-transparent dark:bg-transparent">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger
                id="user-avatar-button-navbar"
                hasChevron={false}
                className="bg-transparent hover:bg-transparent focus:bg-transparent dark:bg-transparent dark:hover:bg-transparent dark:focus:bg-transparent dark:data-[active]:bg-transparent dark:data-[state=open]:bg-transparent"
                onPointerMove={(event) => event.preventDefault()}
              >
                <ImageAvatar className="h-7 w-7 !border-0">
                  <AvatarImage
                    className="object-cover"
                    src={imageUrl}
                    alt="user"
                  />
                  <AvatarFallback>
                    <Icon.ProfileAvatar className="w-7" />
                  </AvatarFallback>
                </ImageAvatar>
              </NavigationMenuTrigger>

              <NavigationMenuContent
                className="relative z-[50]"
                onPointerEnter={(event) => event.preventDefault()}
              >
                <ul className="grid w-[400px] p-4 pt-2 md:w-[170px]">
                  <p className="mb-2 hidden pl-2 text-[.8rem] font-semibold">
                    Account
                  </p>
                  {items.map((component) => (
                    <div key={component.key}>
                      <ListItem
                        key={component.key}
                        label={component.label}
                        onClick={component.onClick}
                        className={component.className}
                      />
                    </div>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Toggle Dark Mode Button */}
        <ModeToggle />
      </div>
    </nav>
  );
};

export default NavigationBar;
