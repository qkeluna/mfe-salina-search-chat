import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IStreamUrlRequest,
  IStreamUrlResponseSchema,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

const getFileLinksService = () => {
  const getFileLinks = async (payload: IStreamUrlRequest) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IStreamUrlResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_FILE_URL,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getFileLinks,
  };
};

export default getFileLinksService;
