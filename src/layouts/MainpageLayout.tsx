/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import Icon from '@/assets/icons/Icon';
import Logo from '@/assets/New_Salina_WebP.webp';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
import NavigationBar from '@/components/customs/Navigation/NavigationBar';
import PictureInPicture from '@/components/customs/PIP/PictureInPicture';
import Sidebar from '@/components/customs/Sidebar/Sidebar';
import Timer from '@/components/customs/Timer/Timer';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Toaster } from '@/components/ui/toaster';
import useIdleTimeout from '@/hooks/useIdleTimeout';
import { mainLang } from '@/lib/lang/mainLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { useLocation } from 'react-router-dom';

const MainpageLayout = ({ className, children }: ILayout) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const isTranscription =
    pathname.includes('/transcription') || pathname.includes('/transcriptions');
  const isDocumentChatView = pathname.includes('/document');
  // const isFilesRoute = pathname.includes('/files');
  const isInEmbedAgentRoute = pathname.includes('/agent/embed');
  // const isInEmbedAgentCustomizePage = pathname === '/agents/embed/instruct-bot';
  // const isInEmbedChatRoute = pathname === '/embed/chat';
  // const isNotes = pathname.includes('/notes');
  // const isInChatHomeRoute = pathname === '/chats';
  // const isInConnectRoute = pathname === MAIN_ROUTES.CONNECT;
  const isInChatPage =
    pathname === '/chats/chat' || pathname === '/chats/document/chat';
  const isLearn = pathname.includes('/learn');
  const isInVideoChat = pathname.includes('/transcriptions/chat');
  // const isInVideoShare = pathname === '/transcriptions/shared';

  const { removeUser, removeSalinaToken } = useAuthStore();
  const { isInactiveModalOpen, setIsInactiveModalOpen } = useMainStore([
    'isInactiveModalOpen',
    'setIsInactiveModalOpen',
  ]);
  const { showPip } = videoPlayerStore(['showPip']);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { theme } = useTheme();

  const minutes = 30;
  const milliseconds = minutes * 60 * 1000;

  // const chat = 'bg-nav-main w-full overflow-y-auto rounded-lg';
  // const chatHome = 'bg-nav-main overflow-hidden w-full rounded-lg';
  // const agents = 'h-screen grid grid-cols-1 w-full overflow-hidden';
  // const defaultClass = `overflow-y-auto h-[calc(100vh-54px)] w-full ${!isDocumentChatView && 'flex flex-col scrollbar'}`;

  // const handleClassName = () => {
  //   return isInChatPage &&
  //     !pathname.includes('/agents') &&
  //     !pathname.includes('/home')
  //     ? chat
  //     : isInChatHomeRoute || isInConnectRoute
  //       ? chatHome
  //       : pathname.includes('/agents')
  //         ? agents
  //         : defaultClass;
  // };

  const handleOnLogout = () => {
    removeUser();
    removeSalinaToken();
    window.location.reload();
    window.location.href = AUTH_ROUTES.LOGIN;
    setIsInactiveModalOpen(false);
  };

  useIdleTimeout(milliseconds, () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    setIsInactiveModalOpen(true);
  });

  return (
    <>
      {isInEmbedAgentRoute && (
        <div className="h-screen">
          {children}
          <Toaster />
        </div>
      )}

      {!isInEmbedAgentRoute && (
        <div
          ref={parentRef}
          className={cn(
            'w-full !overflow-hidden flex flex-col bg-nav-main',
            className,
          )}
        >
          {/* Navigation section */}
          {(isLearn || isInVideoChat || isInChatPage || isTranscription) &&
            showPip && <PictureInPicture parentRef={parentRef} />}

          <div>
            <NotificationBanner />
          </div>

          {isSidebarOpen && (
            <div
              className="w-screen h-full fixed inset-0 bg-gray-900 opacity-25 z-[55]"
              onClick={() => setSidebarOpen(!isSidebarOpen)}
            />
          )}

          <div className={cn('flex items-start justify-start h-screen')}>
            <div className="hidden cursor-pointer bg-nav-main h-full pb-6 min-[850px]:flex flex-col items-center select-none">
              <a href={MAIN_ROUTES.HOME}>
                <img
                  id="unified-salina-logo"
                  src={Logo}
                  alt="unified-salina-logo"
                  className="mt-3 mb-1 size-8"
                />
              </a>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </div>

            {/* Sidebar Mobile Header */}
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.div
                  className="flex w-[250px] items-start fixed top-0 left-0 z-[100] cursor-pointer bg-nav-main h-full pb-6 min-[850px]:flex flex-col select-none"
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  exit={{ x: '-100%' }}
                  transition={{
                    duration: 0.2,
                    type: 'tween',
                    ease: 'easeOut',
                    delay: 0,
                  }}
                >
                  <div className="w-full border-b border-stroke-card">
                    <div className="flex items-center justify-between w-full px-4">
                      <div className="flex items-center justify-start gap-4">
                        <a href={MAIN_ROUTES.HOME}>
                          <img
                            src={Logo}
                            alt="unified-salina-logo"
                            className="w-9 h-9"
                          />
                        </a>
                        <a
                          href={MAIN_ROUTES.HOME}
                          className="flex justify-center items-center cursor-pointer"
                        >
                          <p className="text-text-paragraph sr-only">
                            Salina Logo
                          </p>
                          <Icon.SalinaLogoBeta
                            width="100"
                            height="55"
                            className="text-icon-main"
                          />
                        </a>
                      </div>
                      <div
                        className="cursor-pointer"
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                      >
                        <Icon.Closable className="w-6 h-6 text-icon-main cursor-pointer" />
                      </div>
                    </div>
                  </div>

                  <Sidebar isSidebarOpen={isSidebarOpen} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col w-full">
              {/* Header */}
              {!isTranscription && !isDocumentChatView && (
                <NavigationBar
                  isSidebarOpen={isSidebarOpen}
                  setSidebarOpen={setSidebarOpen}
                />
              )}

              {/* Contents */}
              <div
                // className={cn(
                //   `${handleClassName()}`,
                //   isTranscription &&
                //     'bg-transparent rounded-none overflow-hidden h-[calc(100svh)]',
                //   isLearn && 'bg-red-500/0 rounded-none h-[calc(100vh-78px)]',
                //   isFilesRoute && 'rounded-none h-[calc(100vh)] m-0 w-full',
                //   isInEmbedChatRoute && 'bg-transparent rounded-none',
                //   isNotes && ' rounded-none h-[calc(100vh - 100px)] m-0 w-full',
                //   isInVideoShare &&
                //     'bg-input-and-foreground-main mx-0 mt-0 w-[100%] h-[calc(100svh-3rem)]',
                //   isInEmbedAgentCustomizePage &&
                //     'bg-background-100 mx-0 mt-0 w-[100%] h-[calc(100svh-3.5rem)]',
                //   isDocumentChatView &&
                //     'h-[calc(100svh)] !overflow-hidden w-full',
                // )}
                className="main-container h-[91dvh]"
              >
                {children}
                <Toaster />
              </div>
            </div>
          </div>
          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogDescription
                  className={cn(
                    'flex items-start gap-4',
                    theme !== 'light' && 'text-text-paragraph',
                  )}
                >
                  <AiFillInfoCircle className=" text-[#faad14]" />
                  {mainLang.idleMessage}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button
                  id="logout-button-main"
                  className="text-text-paragraph"
                  variant="outline"
                  onClick={handleOnLogout}
                >
                  {mainLang.logoutButton}
                </Button>
                <Button
                  id="submit-button-main"
                  onClick={() => setIsInactiveModalOpen(false)}
                >
                  <Timer onSubmit={handleOnLogout} />
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </>
  );
};

export default MainpageLayout;
