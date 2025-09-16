/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import useMediaQuery from '@/hooks/useMediaQuery';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IShareAgentMessagesRequestPayload,
  IShareAgentMessagesResponsePayload,
} from '@/lib/typings/IAgentChatThread';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
} from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';

interface Props {
  isDeleting?: boolean;
}

const ShareButton = ({ isDeleting }: Props) => {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { agentDetails, setIsSharing } = useChatStore([
    'agentDetails',
    'setIsSharing',
  ]);
  const { setAgentId } = useAgentListStore(['setAgentId']);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { setShare, showAgentSidebar, showPdfViewer } = useMainStore([
    'setShare',
    'showAgentSidebar',
    'showPdfViewer',
  ]);
  const { toast } = useToast();

  const { shareChat } = chatHistoryService();
  const { shareAgentMessages } = chatThreadService();

  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);

  const agentid = searchParams.get('agentId');

  const {
    mutateAsync: shareAgentMessagesMutation,
    isLoading: isShareAgentMessagesLoading,
  } = useMutation(shareAgentMessages);

  const isChatWithFile =
    !pathname.includes('/home') &&
    !pathname.includes('/agents') &&
    !pathname.includes('/shared');
  const isTranscription = pathname.includes('transcription');

  const showSidebar = showPdfViewer || showAgentSidebar;
  const isDesktopView = useMediaQuery('(min-width: 1200px)');

  const handleShareChat = (payload: IShareChatRequestPayload) => {
    setIsSharing(true);

    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({
          shareModalOpen: true,
          shareLink: response.data.share_id,
          isShareMode: false,
        });
        setSelectedChatIds([]);
        setIsSharing(false);
      },
      onError: (error: any) => {
        setIsSharing(false);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleShareAgentMessages = (
    payload: IShareAgentMessagesRequestPayload,
  ) => {
    shareAgentMessagesMutation(payload, {
      onSuccess: (response: IShareAgentMessagesResponsePayload) => {
        setShare({
          shareModalOpen: true,
          shareLink: response._id,
          isShareMode: false,
        });
        setAgentId(response.agent_share_id);
        setSelectedChatIds([]);
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={cn(
          'fixed bottom-[80px] flex gap-3',
          isTranscription && 'bottom-16',
        )}
      >
        <Button
          id="share-messages-button-chatroom"
          variant="secondary"
          className={cn(
            'w-full disabled:opacity-100',
            isChatWithFile && 'w-full',
            showSidebar && !isDesktopView && 'md:w-[18rem]',
            isTranscription && 'relative ml-6 mr-4 md:w-full',
          )}
          onClick={() => {
            if (isChatWithFile) {
              handleShareChat({
                messages: selectedChatIds,
                // file_id: multipleFileId || currentFileId || null,
              });
            } else {
              handleShareAgentMessages({
                agent_id: agentid! || agentDetails?._id!,
                messages_id: selectedChatIds,
              });
            }
          }}
          loading={isShareLoading || isShareAgentMessagesLoading}
          disabled={
            !selectedChatIds ||
            selectedChatIds.length === 0 ||
            isShareAgentMessagesLoading ||
            isShareLoading ||
            isDeleting
          }
        >
          Share Messages
        </Button>
        <Button
          id="cancel-share-button-chatroom"
          variant="outline"
          className="bg-background-main hover:bg-hover-main hover:text-text-paragraph"
          onClick={() =>
            setShare({
              isShareMode: false,
              shareModalOpen: false,
              shareLink: '',
            })
          }
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default ShareButton;
