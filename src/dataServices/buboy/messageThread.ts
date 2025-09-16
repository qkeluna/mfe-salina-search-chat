import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IMessageDeletePayload,
  IMessageRequestPayload,
  IMessageResponsePayload,
  IMessageUpdatePayload,
} from '@/lib/typings/IAgentChatThread';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();
export const messageThreadService = () => {
  const getMessageDao = async (payload?: IMessageRequestPayload) => {
    const transformedPayload =
      transformPayload<IMessageRequestPayload>(payload);

    const response = await GET<IMessageResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.ALL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getMessageThread = (
    payload?: IMessageRequestPayload,
    retry?: number,
  ) => {
    return useInfiniteQuery<IMessageResponsePayload, Error>(
      ['message_thread', payload],
      async ({ pageParam }: any) => {
        const pagePayload: IMessageRequestPayload = {
          ...(payload as IMessageRequestPayload),
          page: pageParam,
        };
        const response = await getMessageDao(pagePayload);

        return response;
      },
      {
        enabled: !!(payload && payload.chat_thread_id !== ''),
        retry,
        getNextPageParam: (lastPage: IMessageResponsePayload) => {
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

  const updateMessage = async (payload: IMessageUpdatePayload) => {
    const transformedPayload = transformPayload<IMessageUpdatePayload>(payload);

    const response = await POST({
      url: BUBOY.AGENTS.MESSAGE.UPDATE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const deleteMessage = async (payload: IMessageDeletePayload) => {
    const transformedPayload = transformPayload<IMessageDeletePayload>(payload);

    const response = await DELETE({
      url: BUBOY.AGENTS.MESSAGE.DELETE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    getMessageThread,
    updateMessage,
    deleteMessage,
  };
};
