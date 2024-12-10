import { useAxios } from '@/hooks/useAxios';
import {
  IAddFolderRequestPayload,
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
    const response = await POST<IResponse>({
      url: BEBOT.FOLDER.CREATE,
      params: payload,
    });
    return response.data;
  };

  const getFoldersDao = async (payload: IFolderRequestPayload) => {
    const response = await GET<IFolderResponsePayload>({
      url: BEBOT.FOLDER.FOLDER,
      params: payload,
    });
    return response.data;
  };

  const getFolders = (payload: IFolderRequestPayload, enabled: boolean) => {
    // return useQuery<IFolderResponsePayload, Error>(
    return useQuery<IFolderResponsePayload, Error>(
      ['folders', payload],
      () => getFoldersDao(payload),
      { enabled },
    );
  };

  const getInfiniteFolders = (
    payload: IFolderRequestPayload,
    enabled: boolean,
    queryKeyName: string = 'infinite_folders',
    staleTime: number = Infinity,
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
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },

        keepPreviousData: true,
        staleTime,
      },
    );
  };

  const updateFolder = async (payload: IUpdateFolderRequestPayload) => {
    const response = await POST<IResponse>({
      url: BEBOT.FOLDER.UPDATE,
      data: payload,
    });
    return response.data;
  };

  const deleteFolder = async (folderId: string) => {
    const response = await DELETE<any, IResponse>({
      url: BEBOT.FOLDER.DELETE(folderId),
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
