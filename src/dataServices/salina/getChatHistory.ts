import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { GET } = useAxios();

interface Payload {
  chat_room_id: string;
  agent_id?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

const useGetChatHistory = async (payload: Payload) => {
  const transformedPayload = transformPayload(payload);

  // console.log(payload);

  const formData = new FormData();
  formData.append('token', transformedPayload);

  const response = await GET({
    url: SALINA.CHAT.CHAT_HISTORY,
    params: {
      token: transformedPayload,
    },
  });

  return response.data;
};

export default useGetChatHistory;
