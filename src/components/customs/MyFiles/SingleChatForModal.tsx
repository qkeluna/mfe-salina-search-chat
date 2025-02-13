/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { getRelativeDate } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Props = {
  name: string;
  description: string;
  dateCreated: string;
  chatRoomId: string;
  // processId: string;
  fileId: string;
  // fileType: string;
};

const SingleChatForModal = ({
  name,
  description,
  dateCreated,
  chatRoomId,
  // processId,
  fileId, // fileType,
}: Props) => {
  const navigate = useNavigate();
  const { closeModal } = useMainStore(['closeModal']);
  const { setCurrentFileId } = useFileStore();
  const { setCurrentRoomId } = useChatroomStore();

  const handleViewChat = () => {
    setCurrentFileId(fileId);
    navigate(`${MAIN_ROUTES.CHAT}?rid=${chatRoomId}&file=${fileId}`);
    setCurrentRoomId(chatRoomId);

    closeModal();
  };

  return (
    <div
      className="border border-stroke-card rounded-md px-2 py-2 flex items-start gap-3 cursor-pointer"
      onClick={handleViewChat}
    >
      <Icon.ChatIcon className="w-[1.5rem] aspect-square" />
      <div className="">
        <p className="font-semibold">
          {name === 'New Chat' ? 'Chat with this file' : name}
        </p>
        <p className="hidden">{description}</p>
        <p className="text-[.7rem] flex items-center gap-1">
          <Clock className="h-[10px] w-[10px]" />
          {/* {getDateDistanceV1(dateCreated!, { h: 8 }, true, true)} */}
          {getRelativeDate(dateCreated!)}
        </p>
      </div>
    </div>
  );
};

export default SingleChatForModal;
