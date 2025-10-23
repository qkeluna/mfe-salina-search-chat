/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { emptyDashboardLang } from '@/lib/lang/emptyDashboardLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useLocation, useParams } from 'react-router-dom';

interface Props {
  create?: () => void;
  isLoading?: boolean;
  type?: 'chat' | 'files';
  className?: string;
  customMessage?: {
    heading: string;
    label: string;
    cta: string;
    icon: React.ReactNode;
  };
}

const EmptyDashboard = ({
  create,
  isLoading,
  type,
  className,
  customMessage,
}: Props) => {
  const location = useLocation();
  const { setAddToChatroomOpen } = useChatDashboardStore();
  const { setIsCreateProjectModalOpen } = useProjectStore([
    'setIsCreateProjectModalOpen',
  ]);
  const { openNotesModal } = useProjectStore(['openNotesModal']);
  const { setCurrentTab } = useMakeWithAiStore();
  const currentPath = location.pathname;

  const { collection, id } = useParams();
  const collectionId = collection as string;

  const getEmptyMessage = () => {
    switch (currentPath) {
      case '/chats':
        return emptyDashboardLang.Page.Chats;
      case `/chats/${collectionId}`:
        return emptyDashboardLang.Page.ChatsCollection;
      case '/notes':
        return emptyDashboardLang.Page.Notes;
      case '/files':
        return emptyDashboardLang.Page.Files;
      case '/chats/projects':
        return emptyDashboardLang.Page.Projects;
      case `/chats/projects/${id}`:
        if (openNotesModal) {
          return emptyDashboardLang.Page.Notes;
        }
        return type === 'chat'
          ? emptyDashboardLang.Page.Chats
          : emptyDashboardLang.Page.Files;
      case `/chats/document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`:
        return emptyDashboardLang.Page.MakeWithAi;
      default:
        return {
          heading: 'No items found',
          label: 'You don’t have any items yet, start creating some.',
          cta: '',
          icon: <Icon.Folder className="stroke-[#050505] text-[#050505]" />,
        };
    }
  };

  const emptyMessage = customMessage || getEmptyMessage();

  return (
    <div
      className={cn(
        'mb-16 flex h-full w-full flex-col items-center justify-center gap-4 text-text-paragraph',
        className,
      )}
    >
      <div className="rounded-full bg-[#ECECEC] p-7">{emptyMessage.icon}</div>
      <div className="flex flex-col items-center gap-2">
        <p
          className={cn(
            'font-semibold',
            currentPath === `/chats/projects/${id}` && 'text-sm',
          )}
        >
          {emptyMessage.heading}
        </p>
        <p
          className={cn(
            'text-center',
            currentPath === `/chats/projects/${id}` && 'text-xs',
          )}
        >
          {emptyMessage.label}{' '}
          <span
            onClick={() => {
              if (currentPath === '/notes' && typeof create === 'function') {
                create();
              } else if (currentPath === `/chats/${collectionId}`) {
                setAddToChatroomOpen(true);
              } else if (currentPath === '/chats/projects') {
                setIsCreateProjectModalOpen(true);
              } else if (
                currentPath === `/chats/projects/${id}` &&
                openNotesModal
              ) {
                window.location.href = MAIN_ROUTES.NOTES;
              }
              // Highlight the query bar textarea if on workspace route and type is chat
              else if (
                currentPath === `/chats/projects/${id}` &&
                type === 'chat'
              ) {
                document.getElementById('query-bar-textarea-projects')?.focus();
              }
              // Open the add files dropdown if on workspace route and type is files
              else if (
                currentPath === `/chats/projects/${id}` &&
                type === 'files'
              ) {
                document.dispatchEvent(
                  new CustomEvent('trigger-add-files-dropdown'),
                );
              }
              // Set the active tab to All to view all agents
              else if (
                currentPath ===
                `/chats/document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`
              ) {
                setCurrentTab('all');
              }
              // Redirect to home if on any other route
              else {
                window.location.href = MAIN_ROUTES.HOME;
              }
            }}
            className={cn(
              'cursor-pointer text-center font-semibold text-primary-500 underline',
              isLoading && 'pointer-events-none opacity-50',
            )}
          >
            {emptyMessage.cta}
          </span>
        </p>
      </div>
    </div>
  );
};

export default EmptyDashboard;
