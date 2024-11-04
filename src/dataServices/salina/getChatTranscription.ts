import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

const useGetChatTranscription = async (payload: any) => {
  const transformedPayload = transformPayload(payload);
  const response = await GET<any>({
    url: SALINA.CHAT.TRANSCRIPTION_CHAT,
    params: {
      token: transformedPayload,
    },
  });

  return response.data;
};

export default useGetChatTranscription;
