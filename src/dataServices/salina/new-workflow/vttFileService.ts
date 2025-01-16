import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

export type IGetVttLinkRequestPayload = {
  process_id: string;
  // original_language: string;
  target_language?: string;
  translation_model?: string;
};

/**
 * Retrieves the VTT link for the specified translation request.
 * Transforms the payload and makes a GET request to the VTT link endpoint.
 *
 * @param {IGetVttLinkRequestPayload} payload - The request payload containing process ID, original language, target language, and translation model.
 * @returns {Promise<{ original: string; translated: string }>} The original and translated VTT links.
 */
export const getVttLink = async (payload: IGetVttLinkRequestPayload) => {
  // const transformedPayload = transformPayload(payload);
  const response = await GET<{
    original: string;
    translated: string;
  }>({
    url: SALINA.NEW_WORKFLOW.VIDEO_SUBTITLE,
    params: payload,
  });

  return response.data;
};
