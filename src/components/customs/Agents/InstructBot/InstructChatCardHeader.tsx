/* eslint-disable @typescript-eslint/no-redeclare */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { DeleteOutlined } from '@/assets/icons';
import ClockIcon from '@/assets/icons/ClockIcon';
import CopyWithAi from '@/assets/icons/CopyWithAi';
import PencilOutlined from '@/assets/icons/PencilOutlined';
import StarFilledIcon from '@/assets/icons/StarFilledIcon';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import {
  IMessageDeletePayload,
  IMessages,
} from '@/lib/typings/IAgentChatThread';
import { getDateDistanceV1 } from '@/lib/utils';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useState } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { useMutation, useQueryClient } from 'react-query';
import { Flex } from '../../Wrappers';
import PasteToChatModal from './PasteToChatModal';

interface Props {
  chat: IMessages;
  onClickEditButton: () => void;
  refetch?: () => void;
  cardContent: string;
}

const InstructChatCardHeader = ({
  chat,
  onClickEditButton,
  refetch,
  cardContent,
}: Props) => {
  const { isEditClicked, setIsEditClicked } = useInstructBotStore();
  const { handleBuboyUpdateChat } = useChatHooks();
  const { deleteMessage } = messageThreadService();
  const queryClient = useQueryClient();
  const { mutateAsync: mutateDeleteBuboyChat } = useMutation(deleteMessage);

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const handleBuboyDeleteChat = async (payload: IMessageDeletePayload) => {
    setIsDeleteLoading(true);
    try {
      await mutateDeleteBuboyChat(payload);
      queryClient.invalidateQueries(['message_thread']);
      if (refetch) {
        await refetch();
        setIsDeleteLoading(false);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  };

  const pinChatOnClick = () => {
    const payload = {
      _id: chat._id,
      feedback: chat.feedback,
      is_pinned: !chat.is_pinned,
    };
    handleBuboyUpdateChat(payload);
  };

  const onClickEdit = () => {
    onClickEditButton();
    setIsEditClicked(!isEditClicked);
  };

  return (
    <Flex variant="betweenCentered">
      <Flex
        variant="startCentered"
        className="h-full gap-2 text-text-paragraph"
      >
        <HoverCard openDelay={300}>
          <HoverCardTrigger asChild>
            <span className="cursor-pointer">
              <ClockIcon className="w-4" />
            </span>
          </HoverCardTrigger>
          <HoverCardContent
            className="flex px-2 py-1 w-fit lg:hidden"
            align="center"
          >
            <p>{getDateDistanceV1(chat.date_created, { h: 8 })}</p>
          </HoverCardContent>
        </HoverCard>

        <p className="hidden text-sm lg:flex">
          {getDateDistanceV1(chat.date_created, { h: 8 })}
        </p>
      </Flex>
      <Flex variant="endCentered">
        <PasteToChatModal content={chat.content!} />
        <HoverCard openDelay={0}>
          <HoverCardTrigger asChild>
            <Button
              id="edit-button-instruct"
              onClick={onClickEdit}
              variant="ghost"
              className="rounded-full py-0 px-2.5 hover:bg-hover-main"
              disabled={
                (cardContent === '' && isEditClicked) ||
                cardContent.trim() === ''
              }
              icon={
                isEditClicked ? (
                  <FaCheck className="w-4 h-4" />
                ) : (
                  <PencilOutlined className="w-4 h-4 text-text-paragraph" />
                )
              }
            />
          </HoverCardTrigger>
          <HoverCardContent className="px-2 py-1 w-fit" align="center">
            <p>{isEditClicked ? 'Save' : 'Edit'}</p>
          </HoverCardContent>
        </HoverCard>
        <HoverCard openDelay={0}>
          <HoverCardTrigger asChild>
            <Button
              id="copy-button-instruct"
              onClick={() => copyText(chat.content!)}
              variant="ghost"
              className="rounded-full py-0 px-2.5 hover:bg-hover-main"
              icon={<CopyWithAi className="w-4 h-4 text-text-paragraph" />}
            />
          </HoverCardTrigger>
          <HoverCardContent className="px-2 py-1 w-fit" align="center">
            Copy
          </HoverCardContent>
        </HoverCard>
        <span
          className="cursor-pointer w-[27px] flex justify-center"
          onClick={pinChatOnClick}
        >
          <StarFilledIcon
            className={`w-[25px] ${
              chat.is_pinned ? 'fill-[#F0AD00]' : 'fill-gray-400'
            }`}
          />
        </span>
        <HoverCard openDelay={0}>
          <HoverCardTrigger asChild>
            <Button
              id="delete-button-instruct"
              onClick={() => {
                handleBuboyDeleteChat({ _id: chat._id });
              }}
              disabled={isDeleteLoading}
              variant="ghost"
              className="rounded-full py-0 px-2.5 hover:bg-hover-main"
              icon={<DeleteOutlined className="w-4 h-4 text-text-paragraph" />}
            />
          </HoverCardTrigger>
          <HoverCardContent className="px-2 py-1 w-fit" align="center">
            Delete
          </HoverCardContent>
        </HoverCard>
      </Flex>
    </Flex>
  );
};

export default InstructChatCardHeader;
