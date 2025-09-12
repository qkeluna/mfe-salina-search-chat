/* eslint-disable no-console */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';
import {
  IAddAgentRequestPayload,
  IAddAgentResponsePayload,
  IAgentLikesRequestPayload,
  IAgentLikesResponsePayload,
  IAgentStatsRequestPayload,
  IAgentStatsResponsePayload,
  IGetAgentLikesRequestPayload,
  IGetAgentsLikesResponsePayload,
  IGetAgentsListRequestPayload,
  IGetAgentsListResponsePayload,
  IGetShareAgentMessagesRequestPayload,
  IGetShareAgentMessagesResponsePayload,
  IShareAgentRequestPayload,
  IShareAgentResponsePayload,
} from '@/lib/typings/IAgentShare';

const { POST, GET } = useAxios();

export const agentServices = () => {
  const shareAgent = async (payload: IShareAgentRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IShareAgentResponsePayload>({
      url: BUBOY.ONBOARDING.STORE_AGENT,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const shareAgents = async (payload: IShareAgentRequestPayload) => {
    const response = await GET<IShareAgentResponsePayload>({
      url: BUBOY.AGENTS.SHARE,
      params: {
        share_id: payload.share_id,
      },
    });

    return response.data;
  };

  const getShareAgents = (
    initialPayload: IShareAgentRequestPayload,
    enabled?: boolean,
    refetch?: boolean,
  ) => {
    return useInfiniteQuery<IShareAgentResponsePayload, Error>(
      ['agents_guest', initialPayload],
      async ({ pageParam }) => {
        const payload: IShareAgentRequestPayload = {
          ...initialPayload,
          page: pageParam,
        };
        const response = await shareAgents(payload);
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
        keepPreviousData: false,
        staleTime: Infinity,
        refetchInterval: refetch ? 500 : undefined,
      },
    );
  };

  const addAgent = async (payload: IAddAgentRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IAddAgentResponsePayload>({
      url: BUBOY.ONBOARDING.STORE_AGENT,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const agentStatsView = async (payload: IAgentStatsRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IAgentStatsResponsePayload>({
      url: BUBOY.AGENTS.STATS.VIEW,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const agentStatsShare = async (payload: IAgentStatsRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IAgentStatsResponsePayload>({
      url: BUBOY.AGENTS.STATS.SHARE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const agentStatsPrompt = async (payload: IAgentStatsRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IAgentStatsResponsePayload>({
      url: BUBOY.AGENTS.STATS.PROMPT,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const agentStatsLike = async (payload: IAgentLikesRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const data = new FormData();
    data.append('token', transformedPayload);
    const response = await POST<IAgentLikesResponsePayload>({
      url: BUBOY.AGENTS.LIKES,
      data,

      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const getAgentsList = async (payload: IGetAgentsListRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IGetAgentsListResponsePayload>({
      url: BUBOY.AGENTS.LIST,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getAgentStatsLike = async (payload: IGetAgentLikesRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IGetAgentsLikesResponsePayload>({
      url: BUBOY.AGENTS.FEEDBACK,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getSharedAgentMessagesDao = async (
    payload: IGetShareAgentMessagesRequestPayload,
  ) => {
    const response = await GET<IGetShareAgentMessagesResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.SHARED_MESSAGE,
      params: {
        share_id: payload.share_id,
      },
    });

    return response.data;
  };

  const getSharedAgentMessages = (
    payload: IGetShareAgentMessagesRequestPayload,
    isLoaded?: boolean,
  ) => {
    return useInfiniteQuery<IGetShareAgentMessagesResponsePayload, Error>(
      ['shared_agent_messages', payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getSharedAgentMessagesDao(pagePayload);

        return response;
      },
      {
        enabled: isLoaded,
        getNextPageParam: (lastPage: IGetShareAgentMessagesResponsePayload) => {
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
    shareAgent,
    shareAgents,
    addAgent,
    agentStatsView,
    agentStatsShare,
    agentStatsPrompt,
    agentStatsLike,
    getAgentsList,
    getAgentStatsLike,
    getShareAgents,
    getSharedAgentMessagesDao,
    getSharedAgentMessages,
  };
};
