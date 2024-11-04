import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const useReprocessLink = () => {
  type Payload = {
    process_id: string;
  };

  const reprocessLink = async (payload: Payload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.REPROCESS_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    reprocessLink,
  };
};
