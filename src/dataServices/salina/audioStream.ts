import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAudioStreamRequestPayload,
  IAudioStreamResponsePayload,
} from '@/lib/typings/IAudioStream';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

export const useAudioStreamService = () => {
  const audioStream = async (payload: IAudioStreamRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAudioStreamResponsePayload>({
      url: SALINA.TRANSCRIBE.AUDIO_STREAM,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const shareAudioStream = async (payload: { token: string }) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IAudioStreamResponsePayload>({
      url: SALINA.TRANSCRIBE.SHARE_AUDIO_STREAM,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    audioStream,
    shareAudioStream,
  };

  //   const getAudioStreamLink = (payload: IAudioStreamRequestPayload) => {
  //     return useQuery<IChatRoomResponsePayload, Error>(
  //       ['chatrooms', payload],
  //       () => getChatRoomDao(payload),
  //       { enabled },
  //     );
  //   };
};
