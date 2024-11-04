import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

export interface CreateChatRoomPayload {
  transcription_id: string;
  file_name: string;
  extension?: string;
  file_size?: number;
  platform?: 'unified';

  file?: {
    type?: string;
    transcription_name?: string;
    progress_bar?: string;
    processId?: string;
  };
  chat_room_id?: string;
  to_be_summarized?: boolean;
}

const useCreateVideoChatService = () => {
  const useCreateVideoChat = async (payload: CreateChatRoomPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.CHAT.CREATE_VIDEO_CHAT,
      data: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    useCreateVideoChat,
  };
};

export default useCreateVideoChatService;
