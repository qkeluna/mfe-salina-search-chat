import { useAxios } from '@/hooks/useAxios';
import {
  GetFilesPayload,
  IFilesResponse,
  UpadateFilePayload,
} from '@/lib/typings/IFile';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useMutation } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export type UploadVideoFilePayload = {
  transcription_id: string;
  file_size: number;
  platform: string;
  file: {
    type: string;
    transcription_name: string;
  };
  chat_room_id?: string;
};
type UploadVideoFileResponse = {
  data: {
    file_id: string;
    chat_room_id: string;
  };
  server_response: string;
  success: boolean;
};

export const useFileServices = () => {
  const getFiles = async (payload?: GetFilesPayload) => {
    // const transformedPayload = payloadWithToken(payload);
    const response = await GET<IFilesResponse>({
      // url: BEBOT.UPLOAD.FILES,
      url: BEBOT.GET.FILES,
      // params: {
      //   token: transformedPayload,
      // },

      params: {
        ...payload!,
      },

      // data: payload!,
    });

    return response.data;
  };

  const getInifiniteFiles = ({
    keyName,
    payload,
    isEnabled,
    staleTime = Infinity,
  }: {
    keyName: string;
    payload?: GetFilesPayload;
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

        const response = await getFiles(pagePayload);
        return response;
      },

      enabled: isEnabled,

      getNextPageParam: (lastPage: IFilesResponse) => {
        const nextPage = (lastPage.metadata.pagination.current_page || 0) + 1;
        return nextPage <= lastPage.metadata.pagination.total_pages
          ? nextPage
          : null;
      },

      keepPreviousData: true,
      staleTime,
    });
  };

  const updateFile = async (payload: UpadateFilePayload) => {
    const response = await POST({
      url: BEBOT.UPLOAD.UPDATE,
      data: payload,
    });

    return response.data;
  };

  const deleteFile = async (payload: string[]) => {
    const response = await DELETE({
      url: BEBOT.UPLOAD.DELETE,
      data: payload,
    });

    return response.data;
  };

  const uploadVideoFile = async (payload: UploadVideoFilePayload) => {
    // const transformedPayload = transformPayload(payload);

    const response = await POST<UploadVideoFileResponse>({
      url: BEBOT.UPLOAD.VIDEO_FILES,
      data: payload,
    });

    return response.data;
  };

  const uploadVideoFileMutaion = () => {
    const mutation = useMutation({
      mutationFn: uploadVideoFile,
    });

    return mutation;
  };

  return {
    deleteFile,
    updateFile,
    getFiles,
    getInifiniteFiles,
    uploadVideoFileMutaion,
  };
};
