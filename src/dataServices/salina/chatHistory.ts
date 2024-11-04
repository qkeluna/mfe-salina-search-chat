import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IChatHistoryRequestPayload,
  IChatHistoryResponsePayload,
} from '@/lib/typings/ISalinaChatHistory';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET } = useAxios();

export const salinaChatRoomService = () => {
  const getChatHistory = async (payload: IChatHistoryRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await GET<IChatHistoryResponsePayload>({
      url: SALINA.CHAT.CHAT_HISTORY,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getInfiniteChatHistory = (
    payload: IChatHistoryRequestPayload,
    isFetchInFirstLoad: boolean,
  ) => {
    return useInfiniteQuery<IChatHistoryResponsePayload, Error>(
      ['salina_chat_history', payload?.chat_room_id],
      async ({ pageParam }: any) => {
        const pagePayload: IChatHistoryRequestPayload = {
          ...(payload as IChatHistoryRequestPayload),
          page: pageParam,
        };

        const response = await getChatHistory(pagePayload);

        return response;
      },
      {
        enabled: isFetchInFirstLoad,
        getNextPageParam: (lastPage: IChatHistoryResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        keepPreviousData: false,
        staleTime: Infinity,
      },
    );
  };

  return {
    getInfiniteChatHistory,
  };
};
