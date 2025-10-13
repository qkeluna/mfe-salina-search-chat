/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { formatTimeAgoCompact } from '@/lib/utils';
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
  fileId: string;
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
      className="flex cursor-pointer items-start gap-3 rounded-md bg-single-file px-2 py-2 hover:bg-hover-collection-card"
      onClick={handleViewChat}
    >
      <Icon.ChatIcon className="aspect-square w-[1.5rem]" />
      <div className="">
        <p className="font-semibold">
          {name === 'New Chat' ? 'Chat with this file' : name}
        </p>
        <p className="hidden">{description}</p>
        <p className="mt-2 flex items-center gap-1 text-[.7rem]">
          <Clock className="h-[10px] w-[10px]" />
          {formatTimeAgoCompact(dateCreated!)}
        </p>
      </div>
    </div>
  );
};

export default SingleChatForModal;
