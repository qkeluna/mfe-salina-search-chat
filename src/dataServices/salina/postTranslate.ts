/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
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
    payload: IDocumentsTranslateRequest,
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

  /**
   * Translates documents in the queue.
   *
   * @param {IDocumentsTranslateRequest} payload - The request payload for document translation.
   * @returns {Promise<IDocumentsTranslateResponse|undefined>} The response from the document translation request.
   */
  const docsQueueTranslate = async (
    payload: IDocumentsTranslateRequest,
  ): Promise<IDocumentsTranslateResponse | undefined> => {
    try {
      const response = await userTranslateDocsRequest({
        _id: payload._id,
        language_translation_iso_code: payload.language_translation_iso_code,
        created_by: payload.created_by,
      });

      return response;
    } catch (err) {
      console.error(err);
    }
  };

  return {
    userTranslateRequest,
    userTranslateDocsRequest,
    docsQueueTranslate,
  };
};

export default userTranslateRequestService;
