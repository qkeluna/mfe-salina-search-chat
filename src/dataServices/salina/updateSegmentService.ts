import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IUpdateSegment, IUpdateTimestamp } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { DELETE, POST } = useAxios();

type DeleteSegementPayload = {
  process_id: string;
  segment_id: string;
};

export const updateSegmentServices = () => {
  const addTranslatedSegment = async (payload: IUpdateTimestamp) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.TRANSLATE.ADD_TIMESTAMP,
      // headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      // data: formData,
      data: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const deteleteSegement = async (payload: DeleteSegementPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE({
      url: SALINA.TRANSCRIPT.DELETE.SEGMENT,
      data: {
        token: transformedPayload,
      },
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

  return {
    addTranslatedSegment,
    deteleteSegement,
    updateSegment,
  };
};
