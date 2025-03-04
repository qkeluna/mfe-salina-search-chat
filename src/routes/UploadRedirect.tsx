import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { Navigate, useSearchParams } from 'react-router-dom';

interface Props {
  children: React.ReactNode;
}

const UploadRedirect = ({ children }: Props) => {
  const { currentRoomId } = useChatroomStore();
  const { uploadToApp } = useUploadStore();
  const { isUploadingFile } = useChatStore(['isUploadingFile']);

  const [searchParams] = useSearchParams();
  const fileIdFromParams = searchParams.get('fileId');

  const { getChatHistory } = chatHistoryService();

  const { data: chatHistory } = getChatHistory({
    payload: {
      chat_room_id: currentRoomId!,
      page: 1,
      limit: 10,
    },
    enabled: !!currentRoomId!,
    retry: 1,
  });

  const isUploading =
    isUploadingFile ||
    uploadToApp.UploadedFiles.length !== 0 ||
    (chatHistory?.pages?.[0]?.data?.length ?? 0) < 2;

  if (isUploading && fileIdFromParams) {
    return (
      <Navigate
        to={`/document/chat?fileId=${fileIdFromParams}&rid=${currentRoomId}`}
      />
    );
  }

  return children;
};

export default UploadRedirect;
