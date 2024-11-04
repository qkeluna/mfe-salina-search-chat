/* eslint-disable @typescript-eslint/default-param-last */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const useNotes = () => {
  const getNotes = async (payload?: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      // https://api-staging.salina.page/v1/notes
      url: SALINA.NOTES.GET_NOTES,
      // url: 'https://api-staging.salina.app/notes',
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  // const getInifiniteFiles = (
  //   keyName: string,
  //   payload?: GetFilesPayload,
  //   isEnabled?: boolean,
  // ) => {
  //   return useInfiniteQuery({
  //     queryKey: [`${keyName}`, payload],
  //     queryFn: async ({ pageParam }: any) => {
  //       const pagePayload = {
  //         ...payload,
  //         page: pageParam,
  //       };

  //       const response = await getFiles(pagePayload);
  //       return response;
  //     },

  //     enabled: isEnabled,

  //     getNextPageParam: (lastPage: IFilesResponse) => {
  //       const nextPage = (lastPage.meta.pagination.current_page || 0) + 1;
  //       return nextPage <= lastPage.meta.pagination.total_pages
  //         ? nextPage
  //         : null;
  //     },

  //     keepPreviousData: true,
  //     staleTime: Infinity,
  //   });
  // };

  const getInfiniteNotes = (
    keyName: string,
    isEnabled: boolean,
    payload?: any,
  ) => {
    return useInfiniteQuery({
      queryKey: [`${keyName}`, payload],
      queryFn: async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };

        const res = await getNotes(pagePayload);
        return res;
      },
      enabled: isEnabled,

      getNextPageParam: (lastPage: any) => {
        const nextPage = (lastPage.meta.pagination.current_page || 0) + 1;
        return nextPage <= lastPage.meta.pagination.total_pages
          ? nextPage
          : null;
      },
      keepPreviousData: true,
      staleTime: Infinity,
    });
  };

  const createNote = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: SALINA.NOTES.CREATE_NOTE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const updateNote = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.NOTES.UPDATE_NOTE,
      // url: 'https://api-staging.salina.app/notes/update',
      // params: {
      //   token: transformedPayload,
      // },
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const deleteNote = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE<any, any>({
      url: SALINA.NOTES.DELETE_NOTE,
      // url: 'https://api-staging.salina.app/notes/delete',
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };
  return {
    getNotes,
    updateNote,
    deleteNote,
    createNote,
    getInfiniteNotes,
  };
};
