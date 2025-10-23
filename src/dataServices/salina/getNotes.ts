/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/default-param-last */
import { useAxios } from '@/hooks/useAxios';
import {
  IGetNotesResponsePayload,
  IUpdateNoteFilesPayload,
} from '@/lib/typings/IBebotNotes';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE, PUT } = useAxios();

export const useNotes = () => {
  const getNotes = async (payload?: any) => {
    const response = await GET<IGetNotesResponsePayload>({
      url: SALINA.NOTES.GET_NOTES,
      params: payload,
    });

    return response.data;
  };

  const getInfiniteNotes = ({
    keyName,
    payload,
    isEnabled,
    staleTime = Infinity,
  }: {
    keyName: string;
    payload?: any;
    isEnabled?: boolean;
    staleTime?: number;
  }) => {
    return useInfiniteQuery({
      queryKey: [`${keyName}`, payload],
      queryFn: async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };

        const response = await getNotes(pagePayload);
        return response;
      },
      enabled: isEnabled,
      getNextPageParam: (lastPage: IGetNotesResponsePayload) => {
        const nextPage = (lastPage.metadata.current_page || 0) + 1;
        return nextPage <= lastPage.metadata.total_pages ? nextPage : null;
      },
      keepPreviousData: true,
      staleTime,
      cacheTime: 0,
    });
  };

  const createNote = async (payload: any) => {
    const response = await POST<any>({
      url: SALINA.NOTES.CREATE_NOTE,
      data: payload,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const updateNote = async (payload: any) => {
    const response = await POST<any>({
      url: SALINA.NOTES.UPDATE_NOTE,
      data: payload,
    });
    return response.data;
  };

  const deleteNote = async (noteId: string) => {
    const response = await DELETE<any, any>({
      url: SALINA.NOTES.DELETE_NOTE(noteId),
    });
    return response.data;
  };

  const updateFilesNote = async (payload: IUpdateNoteFilesPayload) => {
    const response = await PUT<any, any>({
      url: SALINA.NOTES.UPDATE_FILES_NOTE,
      data: payload,
    });
    return response.data;
  };

  return {
    getNotes,
    updateNote,
    deleteNote,
    createNote,
    getInfiniteNotes,
    updateFilesNote,
  };
};
