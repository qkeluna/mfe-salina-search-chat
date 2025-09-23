import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { toastLang } from '@/lib/lang/toastLang';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import Heading from '../Typography/Heading';

type Props = {
  cardId: string;
  cardName: any;
};

const EditCard = ({ cardId, cardName }: Props) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState(cardName);
  const { closeModal } = useMainStore(['closeModal']);

  const { refetch: refetchChatroom } = useChatDashboardStore();

  const { updateChatRoom } = bebotChatroomService();
  const {
    mutateAsync: updateChatRoomMutation,
    isLoading: isUpdateChatroomLoading,
  } = useMutation(updateChatRoom);

  const handleEditChat = (chat_room_id: string) => {
    if (
      (typeof title === 'string' ? title : title.conversation_name) ===
        cardName ||
      title.trim() === ''
    )
      return;

    updateChatRoomMutation(
      {
        chat_room_id,
        title: typeof title === 'string' ? title : title.conversation_name,
      },
      {
        onSuccess: async () => {
          // if (refetch) {
          //   refetch();
          // }

          if (refetchChatroom) {
            refetchChatroom();
          }

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Chatroom has been renamed',
          });
          closeModal();
        },
        onError: (error: any) => {
          console.error(error);
          closeModal();
        },
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isUpdateChatroomLoading) {
      handleEditChat(cardId);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
  }, []);

  return (
    <div className="flex flex-col gap-3 px-5 py-4">
      <Heading level={4} className="font-semibold">
        Edit
      </Heading>
      <Input
        id="edit-input-editcard"
        onKeyDown={handleKeyDown}
        ref={inputRef}
        value={typeof title === 'string' ? title : title.conversation_name}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        <Button
          id="cancel-edit-button"
          variant="outline"
          size="sm"
          className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
          onClick={() => closeModal()}
        >
          Cancel
        </Button>
        <Button
          id="save-edit-button"
          disabled={
            isUpdateChatroomLoading ||
            (typeof title === 'string' ? title : title.conversation_name) ===
              cardName ||
            title.trim() === ''
          }
          variant="default"
          size="sm"
          onClick={() => handleEditChat(cardId)}
          loading={isUpdateChatroomLoading}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default EditCard;
