import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

const useUpdateModelIdService = () => {
  const useUpdateModelId = async (payload: any) => {
    const transformedPayload = transformPayload<any>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST({
      url: SALINA.CHAT.LLM_CHAT,
      data: payload,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    });

    return response.data;
  };

  return {
    useUpdateModelId,
  };
};

export default useUpdateModelIdService;
