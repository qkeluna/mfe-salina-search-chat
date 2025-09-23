/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useMemo } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import ModelSelection from '../Chat/ModelSelection';
import MicButton from '../Mic/MicButton';
import { TooltipWrapper } from '../Wrappers';

interface Props {
  id: string;
  isCreatingChatroom: boolean;
  handleSend: () => void;
  query: string;
  fileList: File[];
  isExpanded: boolean;
  disableMessageBar: boolean;
  refetch: () => void;
  chatroomData?: any;
  handleSetUserMessageFromMic?: (message: string) => void;
}

const SendButtonGroup = ({
  id,
  isCreatingChatroom,
  handleSend,
  query,
  fileList,
  isExpanded,
  disableMessageBar,
  refetch,
  chatroomData,
  handleSetUserMessageFromMic,
}: Props) => {
  // Stores
  const { selectedAgent, setSelectedAgent } = useChatroomStore();
  const { user } = useAuthStore();
  const { currentFileId } = useFileStore();
  const { selectedProject } = useProjectStore(['selectedProject']);

  // Hooks
  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  const { pathname } = useLocation();
  const isInProjectRoute = pathname.includes(MAIN_ROUTES.PROJECTS.DASHBOARD);

  // Services and Mutations
  const { selectAgent } = chatHistoryService();
  const { getProjects } = projectHistoryService();
  const { mutateAsync: selectAgentMutation, isLoading: isClearingAgent } =
    useMutation(selectAgent);

  const { clearContext } = useContextClearService();
  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);

  const { theme } = useTheme();

  // Remove selected agent
  const handleClearAgent = () => {
    if (isClearingAgent) return;

    selectAgentMutation(
      {
        chat_id: id,
        agent_name: [],
        chat_room_id: chatroomIdFromParams || '',
      },
      {
        onSuccess: () => {
          refetch();
          setSelectedAgent(undefined);
        },
      },
    );
  };

  // Clear chatroom context
  const handleClearContext = (payload: IContextClearRequestPayload) => {
    clearContextMutation(payload, {
      onSuccess: () => {
        refetch();
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
          duration: 3000,
        });
      },
    });
  };

  // Extract project_id from chatroom or workspace
  const projectIdToFetch = useMemo(() => {
    if (selectedProject) {
      return selectedProject.id;
    }

    if (chatroomData?.data?.[0]?.project_id) {
      return chatroomData.data[0].project_id;
    }
    return null;
  }, [selectedProject, chatroomData]);

  // Check if store has the project data we need
  const hasMatchingProject = useMemo(() => {
    return selectedProject?.id === projectIdToFetch;
  }, [selectedProject, projectIdToFetch]);

  // Only fetch project data if store doesn't have the matching project
  const { data: projectData } = getProjects({
    payload: {
      project_id: projectIdToFetch || '',
    },
    enabled: !!projectIdToFetch && !hasMatchingProject && !isInProjectRoute,
  });

  // Get current project when in project workspace OR when chatroom has project_id
  const currentProject = useMemo(() => {
    if (!projectIdToFetch) return null;

    // If store has the project data we need, use it
    if (hasMatchingProject) {
      return selectedProject;
    }

    // Otherwise, use the fetched project data from the API
    return projectData?.pages[0]?.data?.[0] || null;
  }, [projectIdToFetch, hasMatchingProject, selectedProject, projectData]);

  return (
    <div id="send-button-group-chat" className="flex items-center">
      {currentProject && isExpanded && (
        <div className="mr-2 flex items-center gap-2 rounded-lg border-2 border-icon-library bg-icon-project px-3 py-1">
          <Icon.FolderLibrary className="h-4 w-4 text-icon-library" />
          <span className="text-sm text-icon-library">
            {currentProject?.name}
          </span>
        </div>
      )}

      {selectedAgent && isExpanded && (
        <Button
          id="clear-agents-button-chatroom"
          variant="outline"
          className="focus:stroke-main mr-1 h-8 !border-none bg-transparent text-xs font-medium text-text-paragraph shadow-none hover:bg-hover-icon hover:text-text-paragraph md:text-sm"
          size="sm"
          onClick={() => handleClearAgent()}
          disabled={isClearingAgent || disableMessageBar}
        >
          Clear Agent
        </Button>
      )}

      {/* Chat Model Selection */}
      {(isExpanded || isInProjectRoute) && <ModelSelection />}

      {!isInProjectRoute && (
        <TooltipWrapper content="Clear Context" side="top">
          <Button
            data-testid="context-clear-button-chatroom"
            id="context-clear-button-chatroom"
            className={cn(
              'w-fit rounded-md border-0 bg-transparent px-2 hover:bg-hover-button-chat',
              !isExpanded && 'hidden',
            )}
            variant="ghost"
            loading={isClearingContext}
            onClick={() => {
              handleClearContext({
                file_id: currentFileId || undefined,
                chat_room_id: chatroomIdFromParams || '',
                message: '',
                user_id: user._id,
              });
            }}
            disabled={isClearingContext || disableMessageBar}
          >
            <Icon.BroomIcon
              height={16}
              width={16}
              className={cn(
                'text-placeholder-dark',
                theme !== 'light' && 'text-[#FFFFFF]',
                isClearingContext && 'hidden',
              )}
            />
          </Button>
        </TooltipWrapper>
      )}

      {/* Voice Input Button */}
      <MicButton
        id="mic-button-chat"
        height={18}
        width={18}
        isDisabled={isCreatingChatroom || disableMessageBar}
        handleMessageComplete={(message) => {
          handleSetUserMessageFromMic?.(message);
        }}
      />

      {/* Send Button */}
      <button
        id="send-button-chat"
        type="button"
        className={cn(
          'ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent-main transition-all duration-300 hover:bg-accent-main/80 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled-main disabled:opacity-50',
        )}
        onClick={handleSend}
        disabled={
          (query.trim() === '' && fileList.length === 0) ||
          fileList.length > 3 ||
          disableMessageBar ||
          isCreatingChatroom
        }
      >
        {isCreatingChatroom ? (
          <AnimatedLoader
            className="text-white max-md:h-[24px] max-md:w-[24px]"
            width="16"
            height="16"
          />
        ) : (
          <Icon.Navigation className="size-4 text-white" />
        )}
        <p className="sr-only text-xxs">Send</p>
      </button>
    </div>
  );
};

export default SendButtonGroup;
