/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import Icon from '@/assets/icons/Icon';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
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
import { CONFIG } from '@/config/config';
import useIdleTimeout from '@/hooks/useIdleTimeout';
import { mainLang } from '@/lib/lang/mainLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { useLocation } from 'react-router-dom';

const MainpageLayout = ({ className, children }: ILayout) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const isTranscription =
    pathname.includes('/transcription') || pathname.includes('/transcriptions');
  const isInEmbedAgentRoute = pathname.includes('/agent/embed');
  const isInChatPage =
    pathname === '/chats/chat' || pathname === '/chats/document/chat';
  const isLearn = pathname.includes('/learn');
  const isInVideoChat = pathname.includes('/transcriptions/chat');
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const { removeUser, removeSalinaToken } = useAuthStore();
  const { clearAll } = useCriticalOperationsStore();

  const {
    isInactiveModalOpen,
    setIsInactiveModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    activeIcon,
  } = useMainStore([
    'isInactiveModalOpen',
    'setIsInactiveModalOpen',
    'isSidebarOpen',
    'setIsSidebarOpen',
    'activeIcon',
  ]);
  const { theme } = useTheme();

  const minutes = 30;
  const milliseconds = minutes * 60 * 1000;

  // Handle header visibility when sidebar state changes
  useEffect(() => {
    if (isSidebarOpen) {
      setIsHeaderVisible(true);
    }
  }, [isSidebarOpen]);

  // Handle initial load to prevent animation on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoad(false);
    }, 100); // Small delay to ensure store is hydrated
    return () => clearTimeout(timer);
  }, []);
  const handleOnLogout = () => {
    removeUser();
    removeSalinaToken();
    clearAll();
    window.location.reload();
    window.location.href = AUTH_ROUTES.LOGIN;
    setIsInactiveModalOpen(false);
  };

  useIdleTimeout(milliseconds, () => {
    clearAll();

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
            'flex w-full flex-col !overflow-hidden bg-nav-main',
            className,
          )}
        >
          {/* Navigation section */}
          {(isLearn || isInVideoChat || isInChatPage || isTranscription) &&
            activeIcon.includes('pip') && (
              <PictureInPicture parentRef={parentRef} />
            )}

          <div>
            <NotificationBanner />
          </div>

          {/* {isSidebarOpen && (
            <div
              className="w-screen h-full fixed inset-0 bg-gray-900 opacity-25 z-[55]"
              onClick={() => setSidebarOpen(!isSidebarOpen)}
            />
          )} */}

          <div className={cn('flex h-screen items-start justify-start')}>
            <motion.div
              className={cn(
                'hidden h-full cursor-pointer select-none flex-col bg-nav-main pb-6 min-[850px]:flex',
                theme !== 'light' && 'border-stroke-card/50',
              )}
              animate={{
                width: isSidebarOpen ? 200 : 48,
              }}
              transition={{
                duration: isInitialLoad ? 0 : 0.3,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <div
                className={cn(
                  'mb-1 mt-3 flex items-center justify-start gap-3 pl-[.9rem]',
                  isSidebarOpen && 'w-[200px]',
                )}
              >
                <Button
                  variant="ghost"
                  className="w-fit p-0 hover:bg-transparent"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  icon={
                    <Icon.SidebarToggle className="size-[1.2rem] text-text-paragraph" />
                  }
                />

                <motion.div
                  className={cn(
                    'flex flex-shrink-0 items-center gap-2',
                    !isHeaderVisible && 'hidden',
                  )}
                  initial={{ opacity: 0, x: -20 }}
                  animate={
                    isSidebarOpen
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0, x: -20 }
                  }
                  transition={{
                    delay: 0,
                    duration: isSidebarOpen ? 0.3 : 0.2,
                    ease: isSidebarOpen ? 'easeOut' : 'easeInOut',
                  }}
                  onAnimationComplete={() => {
                    if (!isSidebarOpen) {
                      setIsHeaderVisible(false);
                    }
                  }}
                >
                  <a
                    href={MAIN_ROUTES.HOME}
                    className="flex-shrink-0"
                    aria-label="Salina Logo"
                  >
                    <Icon.SalinaLogoWithName className="h-[1.5rem] flex-shrink-0" />
                  </a>
                  <p className="text-xxs text-text-paragraph opacity-50">
                    {CONFIG.APP_VERSION.replace('-alpha', '')}
                  </p>
                </motion.div>
              </div>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </motion.div>

            <div className="flex w-full flex-col">
              {/* Contents */}
              <div className="main-container h-[calc(100vh-16px)]">
                {children}
                <Toaster />
              </div>
            </div>
          </div>
          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent className="border-none shadow-inputFocused">
              <AlertDialogHeader>
                <AlertDialogDescription
                  className={cn(
                    'flex items-start gap-4',
                    theme !== 'light' && 'text-text-paragraph',
                  )}
                >
                  <AiFillInfoCircle className="text-[#faad14]" />
                  {mainLang.idleMessage}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button
                  id="logout-button-main"
                  className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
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
