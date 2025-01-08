import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IMakeWithAIAgentsRequestPayload,
  IMakeWithAIAgentsResponsePayload,
} from '@/lib/typings/IMakeWithAI';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET } = useAxios();

/**
 * Creates a service for interacting with AI agents.
 *
 * @returns {Object} An object containing the getAgentsDao and getAgents functions.
 */
export const makeWithAiService = () => {
  /**
   * Fetches agents data from the API.
   *
   * @param {IMakeWithAIAgentsRequestPayload} [payload] - The request payload for fetching agents.
   * @returns {Promise<IMakeWithAIAgentsResponsePayload>} The response data containing agents information.
   */
  const getAgentsDao = async (payload?: IMakeWithAIAgentsRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IMakeWithAIAgentsResponsePayload>({
      url: BUBOY.MAKEWITHAI.AGENTS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  /**
   * Retrieves agents using infinite query.
   *
   * @param {Object} params - The parameters for fetching agents.
   * @param {IMakeWithAIAgentsRequestPayload} params.payload - The request payload for fetching agents.
   * @param {boolean} [params.enabled] - Flag to enable or disable the query.
   * @returns {Object} The result of the useInfiniteQuery hook.
   */
  const getAgents = ({
    payload,
    enabled,
  }: {
    payload: IMakeWithAIAgentsRequestPayload;
    enabled?: boolean;
  }) => {
    return useInfiniteQuery<IMakeWithAIAgentsResponsePayload, Error>(
      ['makewithai_agents', payload],
      async ({ pageParam }) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getAgentsDao(pagePayload);
        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage) => {
          if (!lastPage?.meta?.pagination) {
            return undefined;
          }
          const nextPage = lastPage.meta.pagination.current_page + 1;
          return nextPage <= lastPage.meta.pagination.total_pages
            ? nextPage
            : undefined;
        },
        keepPreviousData: true,
        staleTime: Infinity,
      },
    );
  };

  return {
    getAgentsDao,
    getAgents,
  };
};
