import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

const useGetChatRoomId = async (payload: any) => {
  const transformedPayload = transformPayload(payload);
  const response = await GET<any>({
    url: SALINA.CHAT.GET_CHAT_ROOM,
    params: {
      token: transformedPayload,
    },
  });

  return response.data;
};

export default useGetChatRoomId;
