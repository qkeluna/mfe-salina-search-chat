import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IDocumentsTranslateRequest,
  IPaginatedTranslateDocsRequest,
  IPaginatedTranslateDocsResponse,
  ITranslateProgressResponse,
  // IDocumentsTranslateMDRequest,
  // ITranslateProgressResponse,
  IUpdateTranslatedDocsRequest,
} from '@/lib/typings/IDocumentsTranslate';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST, PUT } = useAxios();

export type OnDemandTranslatePayloadType = {
  text: string;
  source_lang: string;
  target_lang: string;
  model: string;
};

type OnDemandTranslateResponse = {
  success: boolean;
  message: string;
  data: {
    translated_text: string;
    source_lang: string;
    target_lang: string;
  };
};

export const useTranslateQuery = () => {
  const getUserTranslate = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    // console.log(transformedPayload);
    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getUserTranslateQuery = (payload: any, enabled: boolean) => {
    return useQuery<any, Error>(
      ['translate_query', payload],
      () => getUserTranslate(payload),
      { enabled, refetchInterval: 500 },
    );
  };

  const getOnDemandTranslate = async (
    payload: OnDemandTranslatePayloadType,
  ) => {
    const response = await POST<OnDemandTranslateResponse>({
      url: SALINA.ON_DEMAND_TRANSLATE,
      data: payload,
    });

    return response.data;
  };

  const getTranslateProgress = async (payload: IDocumentsTranslateRequest) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranslateProgressResponse>({
      url: BEBOT.DOCUMENT.CREATE_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getEditTranslateProgress = async (
    payload: IDocumentsTranslateRequest,
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranslateProgressResponse>({
      url: BEBOT.DOCUMENT.EDIT_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getPaginatedTranslateDocs = async (
    payload: IPaginatedTranslateDocsRequest,
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IPaginatedTranslateDocsResponse>({
      url: BEBOT.DOCUMENT.PAGINATED_TRANSLATED,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const updateTranslatedDocs = async (
    payload: IUpdateTranslatedDocsRequest,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await PUT({
      url: BEBOT.DOCUMENT.EDIT_TRANSLATION,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getUserTranslateQuery,
    getUserTranslate,
    getOnDemandTranslate,
    getTranslateProgress,
    getEditTranslateProgress,
    getPaginatedTranslateDocs,
    updateTranslatedDocs,
  };
};
