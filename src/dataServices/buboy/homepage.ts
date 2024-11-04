import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAgentHomepageResponsePayload,
  IAgentHompageRequestPayload,
} from '@/lib/typings/IAgentHomepage';
import { BUBOY } from '@/shared/endpoints/endpoints';

import { useInfiniteQuery, useQuery } from 'react-query';

const { GET } = useAxios();

export const homePageService = () => {
  const getAgents = async (payload: IAgentHompageRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IAgentHomepageResponsePayload>({
      url: BUBOY.AGENTS.HOMEPAGE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getHomepageAgents = (payload: IAgentHompageRequestPayload) => {
    return useQuery<IAgentHomepageResponsePayload, Error>(
      ['agents_homepage'],
      () => getAgents(payload),
      {
        enabled: !!payload,
        staleTime: Infinity,
      }
    );
  };

  const getInfiniteAgents = (
    initialPayload: IAgentHompageRequestPayload,
    enabled?: boolean
  ) => {
    return useInfiniteQuery<IAgentHomepageResponsePayload, Error>(
      ['agents_home_all', initialPayload],
      async ({ pageParam }) => {
        const payload: IAgentHompageRequestPayload = {
          ...initialPayload,
          page: pageParam,
        };
        const response = await getAgents(payload);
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
        keepPreviousData: true,
        // TO NOT REFETCH THE API CALL ON FOCUS OUT
        staleTime: Infinity,
      }
    );
  };

  return {
    getHomepageAgents,
    getInfiniteAgents,
    getAgents,
  };
};
