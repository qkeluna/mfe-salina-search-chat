/* eslint-disable no-underscore-dangle */
import { Textarea } from '@/components/ui/textarea';
import useChatHooks from '@/hooks/useChatHooks';
import { markDownElements } from '@/hooks/useMarkDown';
import { IMessages } from '@/lib/typings/IAgentChatThread';
import { useChatStore } from '@/zustand/stores/chatStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Flex } from '../../Wrappers';
import InstructChatCardHeader from './InstructChatCardHeader';

interface Props {
  chat: IMessages;
  refetch?: () => void;
}

const InstructChatCard = ({ chat, refetch }: Props) => {
  const [isEdit, setIsEdit] = useState(false);
  const [cardContent, setCardContent] = useState<string>(chat.content!);
  const { handleBuboyUpdateChat } = useChatHooks();
  const { chat: chatStoreChat } = useChatStore(['chat']);
  const { setIsEditClicked } = useInstructBotStore();

  const handleUpdateContent = () => {
    const payload = {
      _id: chat._id,
      feedback: chat.feedback,
      is_pinned: !chat.is_pinned,
      content: cardContent,
    };
    handleBuboyUpdateChat(payload, () => {
      if (refetch) {
        refetch();
      }
      setIsEdit(false);
      setIsEditClicked(false);
    });
  };

  const handleOnClickEditButton = () => {
    setIsEdit(!isEdit);
    if (isEdit === true && (cardContent !== '' || cardContent.trim() !== '')) {
      handleUpdateContent();
    }
  };

  return (
    <Flex
      className={`border-stroke-card border max-w-[ ${
        chatStoreChat.instructChatActive ? '225px' : '550px'
      }] w-full p-2 flex-col px-4 gap-2 rounded-md`}
    >
      {/* Header */}
      <InstructChatCardHeader
        chat={chat}
        onClickEditButton={handleOnClickEditButton}
        refetch={refetch}
        cardContent={cardContent}
      />

      {/* Content */}
      <div className="text-sm break-words truncate w-full">
        {isEdit ? (
          <div>
            <Textarea
              placeholder="Type anything..."
              id={`edit-instruct-chat-${chat._id}`}
              className="scrollbar bg-white w-full focus-visible:ring-transparent  h-56 resize-none"
              defaultValue={cardContent}
              onChange={(e) => setCardContent(e.target.value)}
              onKeyDown={(e: any) => {
                if (e.shiftKey && e.code === 'Enter') {
                  setCardContent(`${e.target.value}\n\n`);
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
                    handleUpdateContent();
                    e.preventDefault(); // Optionally prevent default behavior here
                  }
                }
              }}
            />
          </div>
        ) : (
          <ReactMarkdown
            children={cardContent as string}
            remarkPlugins={[remarkGfm]}
            components={markDownElements({
              id: chat?._id,
              // customeOl: 'mt-6',
              // customUl: 'mt-2 mb-0',
              // customLi: 'mt-2',
              // customH1: 'mb-2',
              // customH2: 'mb-2',
              // customH3: 'mb-2',
              // customH4: 'mb-2',
              // customP: 'mb-2 mt-2',
            })}
          />
        )}
      </div>
    </Flex>
  );
};

export default InstructChatCard;
