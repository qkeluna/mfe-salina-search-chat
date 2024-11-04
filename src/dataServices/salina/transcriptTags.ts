import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

const transcriptTags = () => {
  const addTranscribeTag = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.TAGS.ADD,
      data: {
        token: transformedPayload,
      },
    });

    return response;
  };

  const removeTranscribeTag = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.TAGS.REMOVE,
      data: {
        token: transformedPayload,
      },
    });

    return response;
  };
  return {
    addTranscribeTag,
    removeTranscribeTag,
  };
};

export default transcriptTags;
