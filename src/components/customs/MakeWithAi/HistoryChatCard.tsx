/* eslint-disable no-underscore-dangle */
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { markDownElements } from '@/hooks/useMarkDown';
import { displayFootNote } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IChat,
  IUpdateChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import remarkGfm from 'remark-gfm';
import { Flex } from '../Wrappers';
import HistoryChatCardHeader from './HistoryChatCardHeader';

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
    <Flex className="min-h-fit w-full flex-col rounded-md bg-card-main p-2 px-4 hover:bg-hover-collection-card">
      <HistoryChatCardHeader
        chat={chat}
        onClickEditButton={handleOnClickEditButton}
        refetch={refetch}
        parentRef={parentRef}
        cardContent={cardContent}
        isEdit={isEdit}
      />
      <div
        ref={parentRef}
        className="max-h-full w-full overflow-x-scroll truncate break-words pb-2 text-sm"
      >
        {isEdit ? (
          <div>
            <Textarea
              placeholder="Type anything..."
              id={`edit-instruct-chat-${chat._id}`}
              className="scrollbar h-56 w-full resize-none bg-input-field focus-visible:ring-transparent"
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
          <div className="space-y-2" id={`history-markdown-${chat?._id}`}>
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
          </div>
        )}
      </div>
    </Flex>
  );
};

export default HistoryChatCard;
