/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useState } from 'react';
import { getRelativeDate } from '@/lib/utils';
import {
  IChat,
  IDeleteChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { FaCheck } from 'react-icons/fa6';
import { LuClock } from 'react-icons/lu';
import Icon from '@/assets/icons/Icon';
import { copyText } from '@/lib/helpers/copyText';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { errorLang } from '@/lib/lang/errorLang';
import { useMutation } from 'react-query';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { Flex } from '../Wrappers';

interface Props {
  chat: IChat;
  onClickEditButton: () => void;
  refetch?: () => void;
  innerText: string;
  cardContent: string;
}

const HistoryChatCardHeader = ({
  chat,
  onClickEditButton,
  refetch,
  innerText,
  cardContent,
}: Props) => {
  const { deleteChat } = chatHistoryService();
  const { isEditClicked, setIsEditClicked } = useMakeWithAiStore();

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const { mutateAsync: deleteChatMutation } = useMutation(deleteChat);

  const onClickEdit = () => {
    onClickEditButton();
    setIsEditClicked(!isEditClicked);
  };

  const handleDeleteChat = (payload: IDeleteChatRequestPayload) => {
    setIsDeleteLoading(true);
    deleteChatMutation(payload, {
      onSuccess: async () => {
        if (refetch) {
          await refetch();
        }
        setIsDeleteLoading(false);
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Message deleted successfully.',
        });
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
    <Flex variant="betweenCentered">
      <Flex className="gap-2 items-center">
        <LuClock className="w-4 h-4" />
        <p className="text-sm">
          {/* {getDateDistanceV1(chat.date_created, { h: 8 })} */}
          {getRelativeDate(chat.date_created)}
        </p>
      </Flex>
      <Flex variant="endCentered">
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button
              id="edit-button-historychat"
              variant="ghost"
              className="rounded-full py-0 px-2.5"
              onClick={onClickEdit}
              icon={
                isEditClicked ? (
                  <FaCheck className="w-4" />
                ) : (
                  <Icon.PencilOutlined className="w-4" />
                )
              }
              disabled={
                (cardContent === '' && isEditClicked) ||
                cardContent.trim() === ''
              }
            />
          </HoverCardTrigger>
          <HoverCardContent className="w-fit py-1 px-2" align="center">
            {isEditClicked ? 'Save' : 'Edit'}
          </HoverCardContent>
        </HoverCard>

        <HoverCard>
          <HoverCardTrigger asChild>
            <Button
              id="copy-button-historychat"
              onClick={() =>
                copyText(isEditClicked ? cardContent : innerText || '')
              }
              variant="ghost"
              className="rounded-full py-0 px-2.5"
              icon={<Icon.CopyWithAi className="w-4 h-4" />}
            />
          </HoverCardTrigger>
          <HoverCardContent className="w-fit py-1 px-2" align="center">
            Copy
          </HoverCardContent>
        </HoverCard>
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button
              id="delete-button-historychat"
              variant="ghost"
              disabled={isDeleteLoading}
              className="rounded-full py-0 px-2.5"
              icon={<Icon.DeleteOutlined className="w-4 h-4" />}
              onClick={() => {
                handleDeleteChat({ chat_id: chat._id });
              }}
            />
          </HoverCardTrigger>
          <HoverCardContent className="w-fit py-1 px-2" align="center">
            Delete
          </HoverCardContent>
        </HoverCard>
      </Flex>
    </Flex>
  );
};

export default HistoryChatCardHeader;
