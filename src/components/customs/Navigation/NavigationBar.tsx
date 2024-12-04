/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Menu from '@/assets/icons/Menu';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
// import LogoWord from '@/assets/New Salina Logo Words.svg';
import { ProfileAvatar } from '@/assets/icons';
import SalinaLogo from '@/assets/icons/SalinaLogo';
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
import { useTheme } from '@/providers/ThemeProvider';
import { CONFIG } from '@/config/config';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { mainLang } from '@/lib/lang/mainLang';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { PlusIcon } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatIconSection from './ChatIconSection';
import ListItem from './ListItem';

type Props = {
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isSidebarOpen: boolean;
};

const NavigationBar = ({ isSidebarOpen, setSidebarOpen }: Props) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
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
  const { user, removeUser, removeSalinaToken } = useAuthStore();
  const { theme } = useTheme();

  const isInChat =
    pathname.includes('/chat') &&
    !pathname.includes('/chats') &&
    !pathname.includes('/agents');

  const items = [
    {
      key: '5',
      label: (
        <div className="flex flex-col items-start">
          <div
            className={cn(
              'hover:bg-slate-100 p-2 w-full cursor-pointer rounded-md',
              theme !== 'light' && 'hover:bg-card-main',
            )}
          >
            <p className="">Username</p>
            <p className="text-[.8rem] truncate w-[80%] bg-red-500/0 mt-2 font-normal">
              {user?.username
                ? ellipseText(user?.username, 15)
                : ellipseText(
                    `${user?.first_name} ${user?.last_name}` || 'username',
                    15,
                  )}
            </p>
          </div>
          <hr className="w-full m-1 border-stroke-card" />
        </div>
      ),
      // className: 'hover:bg-slate-100 p-2 cursor-pointer',
      // onClick: () => {
      //   window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
      // },
      // icon: (
      //   <UserOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
      // ),
    },
    {
      key: '2',
      label: 'Account Settings',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        // window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
        resetMainStore();
        reset();
        resetChatroom();
        resetFiles();
        setIsVideoAttaching(false);
        setVideoDetails(undefined);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        navigate(MAIN_ROUTES.ACCOUNT_SETTINGS);
      },
      // icon: (
      //   <UserOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
      // ),
    },
    {
      key: '6',
      label: 'Credits',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        // window.location.href = MAIN_ROUTES.CREDITS;
        resetMainStore();
        reset();
        resetChatroom();
        resetFiles();
        setIsVideoAttaching(false);
        setVideoDetails(undefined);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        navigate(MAIN_ROUTES.CREDITS);
      },
      // icon: (
      //   <UserOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
      // ),
    },
    {
      key: '3',
      label: 'Release Notes',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => {
        // window.location.href = MAIN_ROUTES.RELEASE_NOTES;
        resetMainStore();
        reset();
        resetChatroom();
        resetFiles();
        setIsVideoAttaching(false);
        setVideoDetails(undefined);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        navigate(MAIN_ROUTES.RELEASE_NOTES);
      },
      // icon: (
      //   <BulbOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
      // ),
    },
    {
      key: '7',
      label: 'Terms of Service',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => navigate(PUBLIC_ROUTES.TERMS_OF_SERVICE),
    },
    {
      key: '8',
      label: 'Privacy Policy',
      className: cn(
        'hover:bg-slate-100 p-2 cursor-pointer',
        theme !== 'light' && 'hover:bg-card-main',
      ),
      onClick: () => navigate(PUBLIC_ROUTES.PRIVACY_POLICY),
    },
    {
      key: '4',
      label: (
        <div className="flex flex-col items-start">
          <hr className="w-full m-1 border-stroke-card" />
          <span
            className={cn(
              'hover:bg-slate-100 p-2 w-full cursor-pointer rounded-md',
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
      // icon: <LogoutOutlined className=" text-base  " />,
    },
  ];

  return (
    <nav
      className={cn(
        'select-none bg-background-main h-14 px-4 w-full flex items-center justify-between border-b border-stroke-auth-nav',
        // (isInChatHomeRoute || isFilesRoute) &&
        //   'border-b border-stroke-card',
        // isInEmbedAgentCustomizePage && 'bg-background-500',
      )}
    >
      <div
        className="min-[850px]:hidden flex cursor-pointer items-center"
        onClick={() => setSidebarOpen(!isSidebarOpen)}
      >
        <Menu className="text-text-main" />
      </div>

      <a
        href={MAIN_ROUTES.HOME}
        className="hidden min-[850px]:flex justify-center items-center cursor-pointer"
        // onContextMenu={(e) => {
        //   e.preventDefault(); // Prevent default right-click behavior
        //   window.open(
        //     MAIN_ROUTES.HOME,
        //     '_blank',
        //     'noopener,noreferrer',
        //   ); // Open link in a new tab
        // }}
      >
        {/* <img
          id="unified-salina-logo-word"
          src={LogoWord}
          onClick={() => {
            window.location.href = MAIN_ROUTES.HOME;
          }}
          alt="unified-salina-logo-word"
        /> */}
        <SalinaLogo className="text-text-main" />
      </a>
      {/* </Link> */}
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
            className="py-1 px-4 h-8 font-semibold text-xs bg-button-new-chat hover:bg-button-new-chat/80"
            size="sm"
            icon={<PlusIcon height={14} width={14} color="white" />}
            onClick={() => {
              // window.location.href = MAIN_ROUTES.HOME;
              // navigate('asd');
              resetMainStore();
              reset();
              resetChatroom();
              resetFiles();
              setIsVideoAttaching(false);
              setVideoDetails(undefined);
              setShowPdfViewer(false);
              setActivePdfID(undefined);
              navigate(MAIN_ROUTES.HOME);
            }}
          >
            {mainLang.newChatButton}
          </Button>
        </div>

        <NavigationMenu className="bg-transparent z-50 dark:bg-transparent">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger
                id="user-avatar-button-navbar"
                hasChevron={false}
                className="bg-transparent hover:bg-transparent focus:bg-transparent dark:bg-transparent dark:hover:bg-transparent dark:focus:bg-transparent dark:data-[active]:bg-transparent dark:data-[state=open]:bg-transparent"
                onPointerMove={(event) => event.preventDefault()}
                // onPointerLeave={(event) => event.preventDefault()}
              >
                <ImageAvatar className="h-7 w-7 !border-0">
                  <AvatarImage
                    className="object-cover"
                    src={
                      user &&
                      user.profile_image &&
                      user.profile_image.includes('http')
                        ? user.profile_image
                        : `${CONFIG.API_URL}${user.profile_image}` || ''
                    }
                    alt="user"
                  />
                  <AvatarFallback>
                    <ProfileAvatar className="w-7" />
                  </AvatarFallback>
                </ImageAvatar>
              </NavigationMenuTrigger>

              <NavigationMenuContent
                className="z-[50] relative"
                onPointerEnter={(event) => event.preventDefault()}
                // onPointerLeave={(event) => event.preventDefault()}
              >
                <ul className="grid w-[400px] p-4 pt-2 md:w-[170px]">
                  <p className="pl-2 hidden font-semibold mb-2 text-[.8rem]">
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
