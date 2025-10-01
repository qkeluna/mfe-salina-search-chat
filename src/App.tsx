/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-param-reassign */
import ChatScrapedLinksModal from '@/components/customs/Agents/ChatBot/ChatScrapedLinksModal';
import { Modal } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { useTheme } from '@/providers/ThemeProvider';
import { PrivateRoutes, PublicRoutes } from '@/routes';

// Uncomment this if you want to use stagewise toolbar
// import { ReactPlugin } from '@stagewise-plugins/react';
// import { StagewiseToolbar } from '@stagewise/toolbar-react';

import axios from 'axios';
import { useCallback, useEffect } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import Provider from './Provider';
import { copyText } from './lib/helpers/copyText';
import { chatLang } from './lib/lang/chatLang';
import { IIPInfoResponse } from './lib/typings/IGeolocation';
import { cn } from './lib/utils';
import { PUBLIC_ROUTES } from './routings/publicRoutes';
import { useAgentListStore } from './zustand/stores/agentStore';
import { useAuthStore } from './zustand/stores/authStore';
import { useLogStore } from './zustand/stores/logStore';
import { useMainStore } from './zustand/stores/mainStore';
import { shareStore } from './zustand/stores/shareStore';

/**
 * Main component that serves as the entry point for the application.
 *
 * This component:
 * - Manages authentication state and redirects unauthenticated users
 * - Handles route rendering based on authentication status
 * - Displays modals, alerts, and shared content dialogs
 * - Collects geolocation data for logging purposes
 * - Manages window communication for authentication in popup windows
 *
 * @returns The main application UI with appropriate routes and global components
 */
const App = () => {
  const { modalConfig, closeModal, share, setShare, openSourceModal } =
    useMainStore([
      'modalConfig',
      'closeModal',
      'share',
      'setShare',
      'openSourceModal',
    ]);
  const { agentId } = useAgentListStore(['agentId']);
  const { previousButton, setPreviousButton } = shareStore();
  const { user, salinaToken } = useAuthStore();
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const fileID = urlParams.get('fileID');

  const { theme } = useTheme();

  const isSharedChatRoute = window.location.pathname.includes(
    PUBLIC_ROUTES.SHARED_CHAT,
  );

  const renderRoutes = () => {
    if (isSharedChatRoute && !user.token && !user._id) {
      return <PublicRoutes />;
    }

    if (window.opener && !fileID) {
      window.opener.postMessage(
        JSON.stringify({
          ...user,
          ...salinaToken,
        }),
        '*',
      );
      window.close();
    }

    return <PrivateRoutes />;
  };

  const { logsParameter, setLogsParameter } = useLogStore();

  const fetchData = useCallback(async () => {
    try {
      await axios
        .get<IIPInfoResponse>('https://ipapi.co/json/')
        .then((response) => {
          setLogsParameter(response.data);
        });
    } catch (error: any) {
      console.warn(error);
    }
  }, []);

  useEffect(() => {
    if (!logsParameter) {
      fetchData();
    }
  }, [logsParameter]);

  if (!user.token && !user._id && !isSharedChatRoute) {
    window.location.href = '/login';
    return null;
  }

  return (
    <Provider>
      {/* Uncomment this if you want to use stagewise toolbar */}
      {/* <StagewiseToolbar
        config={{
          plugins: [ReactPlugin],
        }}
      /> */}

      <BrowserRouter>
        <Routes>
          <Route path="*" element={renderRoutes()} />
        </Routes>

        {modalConfig.modalOpen && (
          <Modal
            open={modalConfig.modalOpen}
            className={modalConfig.modalClass || 'w-[46rem] px-6 pb-8 pt-4'}
            onClose={() => closeModal(modalConfig)}
            children={modalConfig.modalChildren}
            closeButtonClassName={modalConfig.modalButtonClassName}
          />
        )}

        {openSourceModal && <ChatScrapedLinksModal />}

        <AlertDialog open={share.shareModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogDescription
                className={cn(
                  'flex items-start gap-4',
                  theme !== 'light' && 'text-text-paragraph',
                )}
              >
                <AiFillInfoCircle className="-mt-3.5 flex text-[50px] text-[#faad14]" />
                {chatLang.share}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button
                id="cancel-button-alert"
                className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
                variant="outline"
                onClick={() => setShare({ ...share, shareModalOpen: false })}
              >
                Cancel
              </Button>
              <Button
                id="share-button-alert"
                onClick={() => {
                  const param =
                    window.location.pathname.includes('/agents') ||
                    window.location.pathname.includes('/shared');
                  const basePath = param
                    ? 'messages/shared'
                    : 'chats/chat/shared';
                  const agentIdParam = param ? `&agentId=${agentId}` : '';
                  copyText(
                    `${window.location.origin}/${basePath}?shareid=${share.shareLink}${agentIdParam}`,
                    previousButton === 'shareConversation'
                      ? 'Conversation link copied!'
                      : 'Message copied!',
                  );
                  setShare({ ...share, shareModalOpen: false });
                  setPreviousButton('');
                }}
              >
                Got it!
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
