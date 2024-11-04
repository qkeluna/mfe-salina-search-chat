import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

const useGetSuggestedReplyService = () => {
  const useGetSuggestedReply = async (payload: any) => {
    const response = await POST<any>({
      url: SALINA.CHAT.LLM_SUGGESTED,
      data: payload,
    });

    return response.data;
  };

  return {
    useGetSuggestedReply,
  };
};

export default useGetSuggestedReplyService;
