import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateTimestamp, IUpdateSegment } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

type AddSegmentPayloadType = {
  process_id: string;
  timestamp_start: string;
  timestamp_end: string;
  segment_idx: number;
  timestamp_text: string;
};

const { POST, DELETE } = useAxios();

export const useUpdateTimestamp = () => {
  const updateTranscribeTimestamp = async (payload?: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.UPDATE_TIMESTAMPS,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const updateSegment = async (payload: IUpdateSegment) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIPT.POST.UPDATE_SEGMENT,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const addTranscribeTimestamp = async (payload?: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.ADD_TIMESTAMPS,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const addSegment = async (payload: AddSegmentPayloadType) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIPT.POST.ADD_SEGMENT,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const updateTranslateTimestamp = async (payload?: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.TRANSLATE.UPDATE_TIMESTAMP,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: formData,
    });

    return response.data;
  };

  const deleteTranscribeItem = async (payload: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSCRIBE.DELETE_TIMESTAMP,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const deteleteSegement = async (payload: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSCRIPT.DELETE.SEGMENT,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    addSegment,
    updateSegment,
    deteleteSegement,
    updateTranscribeTimestamp,
    addTranscribeTimestamp,
    updateTranslateTimestamp,
    deleteTranscribeItem,
  };
};
