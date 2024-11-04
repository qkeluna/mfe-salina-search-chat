import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAddFolderRequestPayload,
  IDeleteFolderRequestPayload,
  IFolderRequestPayload,
  IFolderResponsePayload,
  IUpdateFolderRequestPayload,
} from '@/lib/typings/IBebotFolder';
import { IResponse } from '@/lib/typings/ICommon';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const useFolderService = () => {
  const addFolder = async (payload: IAddFolderRequestPayload) => {
    const formData = new FormData();
    const transformedPayload = transformPayload(payload);
    formData.append('token', transformedPayload);

    const response = await POST<IResponse>({
      url: BEBOT.FOLDER.CREATE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const getFoldersDao = async (payload: IFolderRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IFolderResponsePayload>({
      url: BEBOT.FOLDER.FOLDER,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getFolders = (payload: IFolderRequestPayload, enabled: boolean) => {
    return useQuery<IFolderResponsePayload, Error>(
      ['folders', payload],
      () => getFoldersDao(payload),
      { enabled }
    );
  };

  const getInfiniteFolders = (
    payload: IFolderRequestPayload,
    enabled: boolean,
    queryKeyName: string = 'infinite_folders',
    staleTime: number = Infinity
  ) => {
    return useInfiniteQuery<IFolderResponsePayload, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getFoldersDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: IFolderResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },

        // getPreviousPageParam: (lastPage: IFolderResponsePayload) => {
        //   const currentPage = lastPage?.meta?.pagination?.current_page || 1;
        //   return currentPage > 1 ? currentPage - 1 : null;
        // },
        keepPreviousData: true,
        staleTime,
      }
    );
  };

  const updateFolder = async (payload: IUpdateFolderRequestPayload) => {
    const formData = new FormData();
    const transformedPayload = transformPayload(payload);
    formData.append('token', transformedPayload);

    const response = await POST<IResponse>({
      url: BEBOT.FOLDER.UPDATE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const deleteFolder = async (payload: IDeleteFolderRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE<any, IResponse>({
      url: BEBOT.FOLDER.DELETE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    addFolder,
    getFolders,
    getInfiniteFolders,
    updateFolder,
    deleteFolder,
  };
};
