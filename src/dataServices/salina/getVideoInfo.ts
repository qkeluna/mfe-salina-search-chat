import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';

const { GET } = useAxios();

const userVideoInfoService = () => {
  const userVideoInfo = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_INFO,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    userVideoInfo,
  };
};

export default userVideoInfoService;
