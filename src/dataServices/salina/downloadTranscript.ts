import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeExportRequest } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const useDownloadTranscriptService = () => {
  const downloadTranscript = async (payload: ITranscribeExportRequest) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: payload.target_translation_iso_code
        ? `${SALINA.TRANSCRIBE.EXPORT_TRANSLATION}${payload.type}`
        : `${SALINA.TRANSCRIBE.EXPORT}${payload.type}`,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    downloadTranscript,
  };
};
