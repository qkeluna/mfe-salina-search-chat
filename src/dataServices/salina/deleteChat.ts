import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { DELETE } = useAxios();

interface Payload {
  chat_id: string;
}

const useDeleteChatService = () => {
  const useDeleteChat = async (payload: Payload) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.CHAT.CHAT_DELETE,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    useDeleteChat,
  };
};

export default useDeleteChatService;
