/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { copyText } from '@/lib/helpers/copyText';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IChat,
  IDeleteChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { formatTimeAgoCompact } from '@/lib/utils';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useState } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { LuClock } from 'react-icons/lu';
import { useMutation } from 'react-query';
import { Flex, TooltipWrapper } from '../Wrappers';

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
      <Flex className="items-center gap-2">
        <LuClock className="size-3" />
        <p className="text-xxs leading-[1.6]">
          {formatTimeAgoCompact(chat.date_created)}
        </p>
      </Flex>
      <Flex variant="endCentered" className="w-fit">
        <TooltipWrapper content={isEditClicked ? 'Save' : 'Edit'} side="bottom">
          <Button
            id="edit-button-historychat"
            variant="ghost"
            className="rounded-full px-2.5 py-0"
            onClick={onClickEdit}
            icon={
              isEditClicked ? (
                <FaCheck className="w-4" />
              ) : (
                <Icon.PencilOutlined className="w-4" />
              )
            }
            disabled={
              (cardContent === '' && isEditClicked) || cardContent.trim() === ''
            }
          />
        </TooltipWrapper>

        <TooltipWrapper content="Copy" side="bottom">
          <Button
            id="copy-button-historychat"
            onClick={() =>
              copyText(isEditClicked ? cardContent : innerText || '')
            }
            variant="ghost"
            className="rounded-full px-2.5 py-0"
            icon={<Icon.CopyWithAi className="h-4 w-4" />}
          />
        </TooltipWrapper>

        <TooltipWrapper content="Delete" side="bottom">
          <Button
            id="delete-button-historychat"
            variant="ghost"
            disabled={isDeleteLoading}
            className="rounded-full px-2.5 py-0"
            icon={<Icon.DeleteOutlined className="h-4 w-4" />}
            onClick={() => {
              handleDeleteChat({ chat_id: chat._id });
            }}
          />
        </TooltipWrapper>
      </Flex>
    </Flex>
  );
};

export default HistoryChatCardHeader;
