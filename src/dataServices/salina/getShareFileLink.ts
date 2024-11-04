import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IStreamUrlResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

const getShareFileLinkService = () => {
  const getShareFileLink = async (payload: { token: string }) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IStreamUrlResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_SHARE_FILE_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getShareFileLink,
  };
};

export default getShareFileLinkService;
