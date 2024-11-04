import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateSegment } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { AxiosRequestHeaders } from 'axios';

const { POST, DELETE } = useAxios();

type AddTranslatedSegmentPayload = {
  process_id: string;
  translated_by: string;
  language_code: string;
  timestamp_start: string;
  timestamp_end: string;
  segment_idx: number;
  timestamp_text: string;
};

type DeleteTranslatedSegmentPayload = {
  process_id: string;
  translated_by: string;
  language_code: string;
  segment_id: string;
};

type UpdateSentencePayload = {
  process_id: string;
  timestamp_start: string;
  sentence: string;
  language: string;
  model: string;
  reference: number;
};
type ApplyAllSuggestedChangePayload = {
  process_id: string;
  translated_by: string;
  target_translation_iso_code: string;
};

export const useTranslateService = () => {
  const addTranslatedSegment = async (payload: AddTranslatedSegmentPayload) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.ADD_SEGMENT,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const updateTranslatedSegment = async (payload: IUpdateSegment) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.UPDATE_SEGMENT,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const updateTranslatedSetence = async (payload: UpdateSentencePayload) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.UPDATE_SENTENCE,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const applyAllSuggestedChange = async (
    payload: ApplyAllSuggestedChangePayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSLATED_TRANSCRIPT.POST.APPLY_ALL_SUGGESTED_CHANGE,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const deleteTranslatedSegment = async (
    payload: DeleteTranslatedSegmentPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSLATED_TRANSCRIPT.DELETE.DELETE_SEGMENT,
      data: {
        token: transformedPayload,
      },
      headers: {} as AxiosRequestHeaders,
    });
    return response.data;
  };

  return {
    applyAllSuggestedChange,
    updateTranslatedSetence,
    deleteTranslatedSegment,
    addTranslatedSegment,
    updateTranslatedSegment,
  };
};
