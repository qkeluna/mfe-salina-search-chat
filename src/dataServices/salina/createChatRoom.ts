import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

interface Payload {
  transcription_id: string;
  file_name?: string;
}

const useCreateChatRoom = async (payload: Payload) => {
  const transformedPayload = transformPayload<any>(payload);

  const formData = new FormData();
  formData.append('token', transformedPayload);

  const response = await POST({
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    url: SALINA.CHAT.CREATE_CHAT_ROOM,
    data: formData,
  });

  return response.data;
};

export default useCreateChatRoom;
