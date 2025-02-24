import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IProcessReferencePayload,
  IUploadProgressRequestPayload,
  IUploadProgressResponsePayload,
} from '@/lib/typings/IBebotUpload';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

interface ApiErrorResponse {
  response?: {
    data: {
      data: {
        message: string;
      };
    };
  };
}

export const uploadProgressService = () => {
  const getFileProgressDao = async (payload: IUploadProgressRequestPayload) => {
    const response = await GET<IUploadProgressResponsePayload>({
      url: BEBOT.UPLOAD.PROGRESS(payload.file_id),
    });
    return response.data;
  };

  const getNoteProgressDao = async (payload?: IProcessReferencePayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      url: BEBOT.UPLOAD.PROGRESS_REFERENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getFileProgress = (id?: string, refetch?: boolean) => {
    return useQuery<IUploadProgressResponsePayload, ApiErrorResponse>(
      ['file_progress', id],
      () => getFileProgressDao({ file_id: id as string }),
      {
        refetchInterval: 900,
        enabled: refetch && !!id,
        retry: false,
      },
    );
  };

  const getNoteProgress = (type: string, id?: string, refetch?: boolean) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () =>
        getNoteProgressDao({
          reference_id: id as string,
          type,
        }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  const triggerFileProcessReferenceDao = async (
    payload?: IProcessReferencePayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: BEBOT.UPLOAD.PROCESS_REFERENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const triggerFileProcessReference = (
    type: string,
    id?: string,
    refetch?: boolean,
  ) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () =>
        triggerFileProcessReferenceDao({
          reference_id: id as string,
          type,
        }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  const updateFileProcessReferenceDao = async (
    payload?: IProcessReferencePayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: BEBOT.UPLOAD.PROCESS_REFERENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const updateFileProcessReference = (
    type: string,
    id?: string,
    refetch?: boolean,
  ) => {
    return useQuery<IUploadProgressResponsePayload, Error>(
      ['file_progress', id],
      () =>
        updateFileProcessReferenceDao({
          reference_id: id as string,
          type,
        }),
      {
        refetchInterval: 900,
        enabled: refetch,
      },
    );
  };

  return {
    getFileProgressDao,
    getFileProgress,
    triggerFileProcessReference,
    triggerFileProcessReferenceDao,
    updateFileProcessReference,
    updateFileProcessReferenceDao,
    getNoteProgress,
    getNoteProgressDao,
  };
};
