/* eslint-disable no-underscore-dangle */
import {
  IChat,
  IUpdateChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { markDownElements } from '@/hooks/useMarkDown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useRef, useState } from 'react';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useMutation } from 'react-query';
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { errorLang } from '@/lib/lang/errorLang';
import { Textarea } from '@/components/ui/textarea';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { displayFootNote } from '@/lib/helpers/stringHelpers';
import HistoryChatCardHeader from './HistoryChatCardHeader';
import { Flex } from '../Wrappers';

interface Props {
  chat: IChat;
  refetch?: () => void;
}

const HistoryChatCard = ({ chat, refetch }: Props) => {
  const { updateChat } = chatHistoryService();
  const { setIsEditClicked } = useMakeWithAiStore();
  const [cardContent, setCardContent] = useState<string>(chat.content!);
  const [isEdit, setIsEdit] = useState(false);
  const parentRef = useRef<HTMLDivElement>(null);

  const { mutateAsync: updateChatMutation } = useMutation(updateChat);

  const handleUpdateChat = (payload: IUpdateChatRequestPayload) => {
    updateChatMutation(payload, {
      onSuccess: () => {
        if (refetch) {
          refetch();
        }
        setIsEdit(false);
        setIsEditClicked(false);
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

  const handleOnClickEditButton = () => {
    setIsEdit(!isEdit);
    if (isEdit === true && (cardContent !== '' || cardContent.trim() !== '')) {
      handleUpdateChat({ chat_id: chat._id, content: cardContent });
    }
  };

  return (
    <Flex className="border-stroke-card border w-full p-2 flex-col px-4 gap-2 rounded-md">
      <HistoryChatCardHeader
        chat={chat}
        onClickEditButton={handleOnClickEditButton}
        refetch={refetch}
        innerText={parentRef?.current?.innerText || ''}
        cardContent={cardContent}
      />
      <div
        ref={parentRef}
        className="text-sm pb-2 break-words truncate w-full overflow-x-scroll"
      >
        {isEdit ? (
          <div>
            <Textarea
              placeholder="Type anything..."
              id={`edit-instruct-chat-${chat._id}`}
              className="scrollbar bg-white w-full focus-visible:ring-transparent  h-56 resize-none"
              defaultValue={cardContent}
              onChange={(e) => setCardContent(e.target.value)}
              onKeyDown={(e: any) => {
                if (e.shiftKey && e.key === 'Enter') {
                  // Append two new lines if Shift + Enter is pressed
                  setCardContent(`${cardContent}\n\n`);
                } else if (
                  e.key === 'Enter' &&
                  !e.ctrlKey &&
                  !e.altKey &&
                  !e.shiftKey
                ) {
                  // Prevent default behavior if Enter is pressed and content is not empty or just new lines
                  if (cardContent.trim() === '') {
                    e.preventDefault();
                  } else {
                    handleUpdateChat({
                      chat_id: chat._id,
                      content: cardContent.trim(),
                    });
                    e.preventDefault(); // Optionally prevent default behavior here
                  }
                }
              }}
              maxLength={30000}
            />
          </div>
        ) : (
          <ReactMarkdown
            children={displayFootNote({
              content: cardContent as string,
              sources: chat.sources || [],
            })}
            remarkPlugins={[remarkGfm]}
            components={markDownElements({
              id: chat?._id,
            })}
          />
        )}
      </div>
    </Flex>
  );
};

export default HistoryChatCard;
