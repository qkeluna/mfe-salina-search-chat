import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAgentHomepageResponsePayload,
  IAgentHompageRequestPayload,
  IDeleteAgentRequestPayload,
} from '@/lib/typings/IAgentHomepage';
import {
  ICreateAgentRequestPayload,
  ICreateAgentResponsePayload,
} from '@/lib/typings/ICreateAgent';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useChatBotBuilderStore } from '@/zustand/stores/chatBotBuilderStore';
import { useState } from 'react';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const userAgentService = () => {
  const { setIsError } = useChatBotBuilderStore();
  const [shouldRefetch, setShouldRefetch] = useState(true);
  const getAgentsDao = async (payload?: IAgentHompageRequestPayload) => {
    const transformedPayload =
      transformPayload<IAgentHompageRequestPayload>(payload);

    const response = await GET<IAgentHomepageResponsePayload>({
      url: BUBOY.AGENTS.ALL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getSingleAgent = ({
    payload,
    queryKey = 'single_agent',
    enabled,
  }: {
    payload: IAgentHompageRequestPayload;
    queryKey?: string;
    enabled?: boolean;
  }) => {
    return useQuery({
      queryKey: [queryKey],
      queryFn: () => getAgentsDao(payload),
      enabled,
    });
  };

  const getAgents = ({
    initialPayload,
    enabled,
    refetch,
    retry,
  }: {
    initialPayload: IAgentHompageRequestPayload;
    enabled?: boolean;
    refetch?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<IAgentHomepageResponsePayload, Error>(
      ['agents_user_all', initialPayload],
      async ({ pageParam }) => {
        const payload: IAgentHompageRequestPayload = {
          ...initialPayload,
          page: pageParam,
        };
        const response = await getAgentsDao(payload);
        return response;
      },
      {
        getNextPageParam: (lastPage) => {
          const nextPage = lastPage.meta.pagination.current_page + 1;
          return nextPage <= lastPage.meta.pagination.total_pages
            ? nextPage
            : undefined;
        },
        enabled,
        retry,
        keepPreviousData: false,
        // TO NOT REFETCH THE API CALL ON FOCUS OUT
        staleTime: Infinity,
        refetchInterval: shouldRefetch && refetch ? 3000 : undefined,
        onError: (error) => {
          if (error.message.includes('404')) {
            setIsError(true);
            setShouldRefetch(false);
          }
          if (error.message.includes('500')) {
            setShouldRefetch(false);
          }
        },
      }
    );
  };

  const createAgent = async (payload: ICreateAgentRequestPayload) => {
    const transformedPayload =
      transformPayload<ICreateAgentRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await POST<ICreateAgentResponsePayload>({
      url: BUBOY.AGENTS.CREATE,
      data: formData,
    });
    return response.data;
  };

  const updateAgent = async (payload?: {
    token?: ICreateAgentRequestPayload;
  }) => {
    const transformedPayload = transformPayload<ICreateAgentRequestPayload>(
      payload?.token
    );

    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await POST<ICreateAgentResponsePayload>({
      url: BUBOY.AGENTS.UPDATE,
      data: formData,
    });
    return response.data;
  };

  const deleteAgent = async (payload: IDeleteAgentRequestPayload) => {
    const transformedPayload =
      transformPayload<IDeleteAgentRequestPayload>(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await DELETE({
      url: BUBOY.AGENTS.DELETE,
      data: formData,
    });
    return response.data;
  };

  return {
    getSingleAgent,
    getAgentsDao,
    getAgents,
    createAgent,
    updateAgent,
    deleteAgent,
  };
};
