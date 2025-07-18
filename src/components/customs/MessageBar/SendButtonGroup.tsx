/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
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
}: Props) => {
  // Stores
  const { selectedAgent, setSelectedAgent } = useChatroomStore();
  const { user } = useAuthStore();
  const { currentFileId } = useFileStore();

  // Hooks
  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  // Services and Mutations
  const { selectAgent } = chatHistoryService();
  const { mutateAsync: selectAgentMutation, isLoading: isClearingAgent } =
    useMutation(selectAgent);

  const { clearContext } = useContextClearService();
  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);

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

  return (
    <div id="send-button-group-chat" className="flex items-center gap-1">
      {selectedAgent && (
        <Button
          id="clear-agents-button-chatroom"
          variant="outline"
          className="h-8 text-xs font-medium rounded-md md:text-sm bg-input-and-foreground-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-icon hover:text-text-paragraph"
          size="sm"
          onClick={() => handleClearAgent()}
          disabled={isClearingAgent || disableMessageBar}
        >
          Clear Agent
        </Button>
      )}

      {/* Chat Model Selection */}
      {isExpanded && <ModelSelection />}

      {/* Voice Input Button */}
      <MicButton
        id="mic-button-chat"
        height={18}
        width={18}
        isDisabled={isCreatingChatroom || disableMessageBar}
      />

      <TooltipWrapper content="Clear Context" side="bottom">
        <Button
          data-testid="context-clear-button-chatroom"
          id="context-clear-button-chatroom"
          className={cn(
            'bg-transparent hover:bg-hover-button-chat border-0 rounded-md px-2 w-fit',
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
              isClearingContext && 'hidden',
            )}
          />
        </Button>
      </TooltipWrapper>

      {/* Send Button */}
      <button
        id="send-button-chat"
        type="button"
        className={cn(
          'w-8 h-8 rounded-full transition-all duration-300 bg-accent-main hover:bg-accent-main/80 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed flex items-center justify-center',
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
            className="max-md:h-[24px] max-md:w-[24px] text-white"
            width="16"
            height="16"
          />
        ) : (
          <Icon.Navigation className="text-white size-4" />
        )}
        <p className="sr-only text-xxs">Send</p>
      </button>
    </div>
  );
};

export default SendButtonGroup;
