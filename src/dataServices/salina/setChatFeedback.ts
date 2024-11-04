import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

interface Payload {
  chat_id: string;
  feedback: boolean;
}

const useSetChatFeedbackService = () => {
  const useSetChatFeedback = async (payload: Payload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.CHAT.CHAT_FEEDBACK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    useSetChatFeedback,
  };
};

export default useSetChatFeedbackService;
