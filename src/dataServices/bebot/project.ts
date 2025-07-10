import { useAxios } from '@/hooks/useAxios';
import {
  ICreateProjectRequestPayload,
  ICreateProjectResponsePayload,
  IGetProjectRequestPayload,
  IGetProjectResponsePayload,
  IUpdateProjectRequestPayload,
} from '@/lib/typings/IProject';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE, PUT } = useAxios();

export const projectHistoryService = () => {
  const createProject = async (payload: ICreateProjectRequestPayload) => {
    const response = await POST<ICreateProjectResponsePayload>({
      url: BEBOT.PROJECTS.CREATE,
      data: payload,
    });

    return response.data;
  };

  const getProjectsDao = async (payload?: IGetProjectRequestPayload) => {
    const response = await GET<IGetProjectResponsePayload>({
      url: BEBOT.PROJECTS.GET,
      params: payload,
    });
    return response.data;
  };

  const getProject = ({
    payload,
    enabled,
    queryKeyName,
    staleTime = Infinity,
  }: {
    payload: IGetProjectRequestPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useQuery<IGetProjectResponsePayload, Error>(
      [queryKeyName || 'project', payload],
      () => getProjectsDao(payload),
      {
        enabled: enabled && !!payload,
        staleTime,
      },
    );
  };

  const getProjects = ({
    payload,
    enabled,
    queryKeyName = 'infinite_projects',
    staleTime = Infinity,
  }: {
    payload: IGetProjectRequestPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useInfiniteQuery<IGetProjectResponsePayload, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload: IGetProjectRequestPayload = {
          ...(payload as IGetProjectRequestPayload),
          page: pageParam,
        };
        const response = await getProjectsDao(pagePayload);
        return response;
      },
      {
        enabled: enabled && !!payload,
        getNextPageParam: (lastPage: IGetProjectResponsePayload) => {
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },
        keepPreviousData: false,
        staleTime,
      },
    );
  };

  const updateProject = async (payload: IUpdateProjectRequestPayload) => {
    const response = await PUT({
      url: BEBOT.PROJECTS.PUT,
      data: payload,
    });

    return response.data;
  };

  const deleteProject = async (payload: { project_id: string }) => {
    const response = await DELETE({
      url: BEBOT.PROJECTS.DELETE,
      params: { project_id: payload.project_id },
    });

    return response.data;
  };

  return {
    createProject,
    getProject,
    getProjects,
    updateProject,
    deleteProject,
  };
};
