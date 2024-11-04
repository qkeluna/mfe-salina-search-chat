import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

const useLinkProcessService = () => {
  const useLinkProcess = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.PROCESS_LINK,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    useLinkProcess,
  };
};

export default useLinkProcessService;
