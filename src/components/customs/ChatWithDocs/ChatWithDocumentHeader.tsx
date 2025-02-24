import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { chatLang } from '@/lib/lang/chatLang';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useCallback, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import UploadInProgressModal from '@/components/customs/ChatWithDocs/UploadInProgressModal';
import { MAIN_ROUTES } from '@/routings/mainRoutes';

const ChatWithDocumentHeader = () => {
  const { state, search, pathname } = useLocation();
  const {
    setShowDocumentChat,
    setShowPdfViewer,
    setShowAgentSidebar,
    setShowFilesSidebar,
    setShowActivitySidebar,
    setDisableAgentSidebar,
    setModalConfig,
  } = useMainStore([
    'setShowDocumentChat',
    'setShowPdfViewer',
    'setShowAgentSidebar',
    'setShowFilesSidebar',
    'setShowActivitySidebar',
    'setDisableAgentSidebar',
    'setModalConfig',
  ]);

  const { setShowNotes } = transcribeStore(['setShowNotes']);
  const { uploadToApp } = useUploadStore();
  const { isUploadingFile, isBotTyping, isError } = useChatStore([
    'isUploadingFile',
    'isBotTyping',
    'isError',
  ]);

  const isUploading = isUploadingFile || uploadToApp.UploadedFiles.length !== 0;

  const handleLinkClick = useCallback((path: string) => {
    if (path === 'translate' || path === 'makewithai') {
      setShowPdfViewer(true);
      setShowActivitySidebar(false);
      setShowDocumentChat(false);
      setShowAgentSidebar(false);
      setShowFilesSidebar(false);
      setShowNotes(false);
      setDisableAgentSidebar(true);
    }
  }, []);

  useEffect(() => {
    if (
      pathname.includes('document/makewithai') ||
      pathname.includes('document/translate')
    ) {
      setDisableAgentSidebar(true);
      setShowDocumentChat(false);
    }
  }, [pathname]);

  return (
    <div className="flex h-full gap-4 items-center bg-red-500/0">
      <Button
        variant="ghost"
        icon={<Icon.Back className="size-[1.5rem]" />} // <ArrowDownHalfTriangle className="w-[1.3rem] rotate-90" />
        id="back-button-chatroom"
        className=""
        size="sm"
        onClick={() => {
          window.location.href = MAIN_ROUTES.FILES;
        }}
      />
      {chatLang.links.map((link) => {
        return (
          <p
            id={`transcription-header-route-${link.label}`}
            key={`transcription-header-key-${link.label}`}
            className={cn(
              'h-full flex items-center relative text-[.9rem] text-sm whitespace-nowrap',
              (link.disabled ||
                (!pathname.endsWith(link.path) && isBotTyping) ||
                (!pathname.endsWith(link.path) && isUploading) ||
                (!pathname.endsWith(link.path) && isError)) &&
                'pointer-events-none opacity-50',
              //   link.hide && 'hidden',
            )}
          >
            <NavLink
              end
              key={`learn-nav-outlet-${link.label}`}
              className={({ isActive }) => {
                const active = isActive
                  ? 'text-primary-500 after:content-[""] after:w-full after:h-[.1rem] after:bg-primary-500 after:absolute after:-bottom-[1px] after:left-[0] z-[50] after:rounded-full font-semibold'
                  : '';

                return `${active} block`; // style for active route
              }}
              to={`${link.path}${search}`}
              state={{ ...state }}
              onClick={(e) => {
                if (
                  isUploading &&
                  (link.path === 'translate' || link.path === 'makewithai')
                ) {
                  e.preventDefault();
                  setModalConfig({
                    modalChildren: <UploadInProgressModal path={link.label} />,
                    modalOpen: true,
                    modalClass: 'w-full max-w-[495px]',
                  });

                  setShowActivitySidebar(false);
                  setShowFilesSidebar(false);
                } else {
                  handleLinkClick(link.path);
                }
              }}
            >
              {link.path === 'makewithai' ? (
                <span className="flex gap-1">
                  <Icon.MagicWand className="w-4 h-4" />
                  {link.label}
                </span>
              ) : (
                link.label
              )}
            </NavLink>
          </p>
        );
      })}
    </div>
  );
};

export default ChatWithDocumentHeader;
