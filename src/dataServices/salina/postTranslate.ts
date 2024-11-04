import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IDocumentsTranslateRequest,
  IDocumentsTranslateResponse,
} from '@/lib/typings/IDocumentsTranslate';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

const userTranslateRequestService = () => {
  const userTranslateRequest = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.TRANSLATE.CREATE,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const userTranslateDocsRequest = async (
    payload: IDocumentsTranslateRequest
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<IDocumentsTranslateResponse>({
      url: BEBOT.DOCUMENT.CREATE_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    userTranslateRequest,
    userTranslateDocsRequest,
  };
};

export default userTranslateRequestService;
