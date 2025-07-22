import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { copyText } from '@/lib/helpers/copyText';
import {
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TooltipWrapper } from '../Wrappers';

interface Props {
  className?: string;
  handleDeleteChat: (payload: IDeleteChatRequestPayload) => void;
  chatId: string;
  isAssistant: boolean;
  innerText?: string;
  feedback?: boolean | null;
  handleChatFeedback: (payload: IChatFeedbackRequestPayload) => void;
  index?: number;
  isBotTyping?: boolean;
  isSummary?: boolean;
  isLoadingAction?: boolean;
  isDeleting?: boolean;
  messagePair?: {
    user: MessageType[];
    assistant: MessageType[];
  }[];
}

const MessageActions = ({
  className,
  handleDeleteChat,
  chatId,
  isAssistant,
  innerText,
  feedback,
  handleChatFeedback,
  index,
  isBotTyping,
  isSummary,
  isLoadingAction,
  isDeleting,
  messagePair,
}: Props) => {
  const { setShare, share } = useMainStore(['setShare', 'share']);
  const { isLoading, isSharing } = useChatStore(['isLoading', 'isSharing']);
  const [searchParams] = useSearchParams();
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();

  const agent = searchParams.get('agent');

  const [openDeleteMessageDialog, setOpenDeleteMessageDialog] = useState(false);

  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const { theme } = useTheme();

  const isInFirstPair = () => {
    if (messagePair && messagePair.length > 0) {
      const firstPair = messagePair[0];
      if (isAssistant) {
        return firstPair.assistant.some((msg) => msg.id === chatId);
      }
      return firstPair.user[0].id === chatId;
    }
    return false;
  };

  const displayDeleteButton = () => {
    if (messagePair) {
      return !isInFirstPair();
    }

    return (
      (!isAssistant && index && index > 0) ||
      (isAssistant && index && index > 1)
    );
  };

  useEffect(() => {
    setTimeout(() => {
      if (deleteButtonRef.current) {
        deleteButtonRef.current.focus();
      }
    }, 0);
  }, [openDeleteMessageDialog]);

  return (
    <div className={cn('flex gap-1.5 items-center mt-4', className)}>
      {isAssistant && (
        <>
          <TooltipWrapper side="bottom" content="Good response">
            <Button
              id="like-chat-button-chatroute"
              variant="ghost"
              className={cn(
                'size-5 p-0 flex items-center justify-center hover:bg-stroke-main',
                agent && 'hidden',
                isLoadingAction && 'pointer-events-none',
              )}
              onClick={() => {
                if (!feedback) {
                  handleChatFeedback({ chat_id: chatId, feedback: true });
                } else {
                  handleChatFeedback({ chat_id: chatId, feedback: null });
                }
              }}
              disabled={isLoading}
            >
              <Icon.Like
                isLiked={feedback!}
                className={cn(
                  'text-icon-main text-base size-full',
                  feedback && 'text-primary-500',
                )}
              />
            </Button>
          </TooltipWrapper>

          <TooltipWrapper side="bottom" content="Bad response">
            <Button
              id="unlike-chat-button-chatroute"
              variant="ghost"
              className={cn(
                'size-5 p-0 flex items-center justify-center hover:bg-stroke-main',
                agent && 'hidden',
                isLoadingAction && 'pointer-events-none',
              )}
              onClick={() => {
                if (feedback === null || feedback) {
                  handleChatFeedback({ chat_id: chatId, feedback: false });
                } else {
                  handleChatFeedback({ chat_id: chatId, feedback: null });
                }
              }}
              disabled={isLoading}
            >
              <Icon.Dislike
                className={cn(
                  'text-icon-main text-base size-full',
                  feedback === false && 'text-primary-500',
                )}
              />
            </Button>
          </TooltipWrapper>
        </>
      )}

      <TooltipWrapper side="bottom" content="Share">
        <Button
          id="share-chat-button-chatroute"
          variant="ghost"
          className={cn(
            'size-5 p-0 flex items-center justify-center hover:bg-stroke-main',
            agent && 'pointer-events-none opacity-40',
          )}
          onClick={() =>
            setShare({ ...share, isShareMode: !share.isShareMode })
          }
          disabled={isLoading || isBotTyping || isSharing}
        >
          <Icon.Share className="text-icon-main text-base size-full" />
        </Button>
      </TooltipWrapper>

      <TooltipWrapper side="bottom" content="Copy">
        <Button
          id="copy-button-chatroute"
          variant="ghost"
          className="size-5 p-0 flex items-center justify-center hover:bg-stroke-main"
          onClick={() => {
            copyText(innerText || '');
          }}
          disabled={isLoading || isBotTyping || isSharing}
        >
          <Icon.Copy className="text-icon-main text-base size-full" />
        </Button>
      </TooltipWrapper>

      {!isSummary && displayDeleteButton() ? (
        <TooltipWrapper side="bottom" content="Delete">
          <Button
            id="trash-chat-button-chatroute"
            variant="ghost"
            className={cn(
              'h-5 w-5 p-0 flex items-center justify-center hover:bg-stroke-main',
              agent && 'hidden',
            )}
            onClick={() => {
              setOpenDeleteMessageDialog(true);
            }}
            disabled={isDeleting || isBotTyping || isSharing}
          >
            <Icon.Trash className="text-icon-main text-base size-full" />
          </Button>
        </TooltipWrapper>
      ) : null}

      <AlertDialog open={openDeleteMessageDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              Delete Message
            </AlertDialogTitle>
            <AlertDialogDescription
              className={cn('', theme !== 'light' && 'text-text-paragraph')}
            >
              {`This action cannot be undone. This will permanently delete this conversation from our servers, including the corresponding ${
                isAssistant ? 'user chat' : 'assistant response'
              }.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-alert-button-chathome"
              variant="outline"
              disabled={isDeleting}
              onClick={() => {
                setOpenDeleteMessageDialog(false);
              }}
            >
              Cancel
            </Button>
            <Button
              id="continue-delete-button-chathome"
              ref={deleteButtonRef}
              disabled={isDeleting}
              loading={isDeleting}
              variant="default"
              onClick={() => {
                const filteredArray = selectedChatIds.filter(
                  (item) => item !== chatId,
                );
                setSelectedChatIds(filteredArray);

                if (chatId.trim().length > 1) {
                  handleDeleteChat({ chat_id: chatId });
                }
              }}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MessageActions;
