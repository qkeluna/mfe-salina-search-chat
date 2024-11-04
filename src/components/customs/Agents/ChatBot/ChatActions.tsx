import { DeleteOutlined } from '@/assets/icons';
import ShareWithAi from '@/assets/icons/CopyWithAi';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import { Register } from '@/pages/auths';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useState } from 'react';
import { AiOutlineShareAlt } from 'react-icons/ai';
// import { useQueryClient } from 'react-query';
import { useLocation } from 'react-router-dom';

interface Props {
  className?: string;
  chatId: string;
  //   isAssistant?: boolean;
  innerText?: string;
  //   feedback?: boolean | null;
  refetch?: () => void;
  welcomeMessage?: boolean;
}

const ChatActions = ({
  className,
  chatId,
  innerText,
  refetch,
  welcomeMessage,
}: Props) => {
  const { handleBuboyDeleteChat } = useChatHooks();
  const { selectedChatIds } = useChatroomStore();
  // const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const location = useLocation();

  const { setShare, share, setModalConfig } = useMainStore([
    'setShare',
    'share',
    'setModalConfig',
  ]);

  const [isLoading, setIsLoading] = useState(false);

  const handleDeleteChat = async () => {
    setIsLoading(true);
    try {
      if (!user.is_user_verified) {
        setModalConfig({
          modalOpen: true,
          modalChildren: <Register />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        await handleBuboyDeleteChat({
          _id: chatId,
        });
        // queryClient.invalidateQueries('message_thread');
        if (refetch) {
          await refetch();
        }

        toast({
          variant: 'success',
          title: 'Message deleted',
          description: 'The message has been successfully deleted.',
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setShare({ ...share, isShareMode: false });
  }, [location]);

  return (
    <div className={`flex ${className} gap-2 mt-4`} key={chatId}>
      {/* {isAssistant && (
        <>
          <Button
            variant="ghost"
            className="h-5 w-5 p-0 flex items-center justify-center"
            onClick={() => {
              //   if (!feedback) {
              //     handleChatFeedback({ chat_id: chatId, feedback: true });
              //   } else {
              //     handleChatFeedback({ chat_id: chatId, feedback: null });
              //   }
            }}
          >
            {feedback ? (
              <AiFillLike className="text-primary-500 text-base" />
            ) : (
              <AiOutlineLike className="text-black text-base" />
            )}
          </Button>
          <Button
            variant="ghost"
            className="h-5 w-5 p-0 flex items-center justify-center"
            onClick={() => {
              //   if (feedback === null || feedback) {
              //     handleChatFeedback({ chat_id: chatId, feedback: false });
              //   } else {
              //     handleChatFeedback({ chat_id: chatId, feedback: null });
              //   }
            }}
          >
            {feedback === false ? (
              <AiFillDislike className="text-red-500 text-base" />
            ) : (
              <AiOutlineDislike className="text-black text-base" />
            )}
          </Button>
        </>
      )} */}

      <Button
        id="share-button-agent"
        variant="ghost"
        className="h-5 w-5 p-0 flex items-center justify-center hover:bg-stroke-main"
        onClick={() => {
          if (!user.is_user_verified) {
            // setModalConfig({
            //   modalOpen: true,
            //   modalChildren: <Register />,
            //   modalClass: 'w-[min(90%,26rem)] overflow',
            // });
          } else {
            setShare({ ...share, isShareMode: !share.isShareMode });
          }
        }}
      >
        <AiOutlineShareAlt className="text-icon-main text-base" />
      </Button>
      <Button
        id="share-ai-button-agent"
        variant="ghost"
        className="h-5 w-5 p-0 flex items-center justify-center hover:bg-stroke-main"
        onClick={() => copyText(innerText || '')}
      >
        <ShareWithAi className="text-icon-main text-base size-4" />
      </Button>
      {!welcomeMessage && (
        <Button
          id="delete-button-agent"
          variant="ghost"
          className="h-5 w-5 p-0 flex items-center justify-center hover:bg-stroke-main"
          onClick={handleDeleteChat}
          disabled={isLoading || selectedChatIds.length > 0}
        >
          <DeleteOutlined className="size-4 text-icon-main text-base" />
        </Button>
      )}
    </div>
  );
};

export default ChatActions;
