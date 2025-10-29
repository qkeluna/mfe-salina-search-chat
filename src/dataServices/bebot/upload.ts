/* eslint-disable @typescript-eslint/naming-convention */
import { useAxios } from '@/hooks/useAxios';
import {
  IGetUrlRequestPayload,
  IUploadRequestPayload,
  IUploadResponsePayload,
} from '@/lib/typings/IBebotUpload';
import { IFilesResponse } from '@/lib/typings/IFile';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { POST, GET } = useAxios();
export const bebotUploadService = () => {
  const upload = async (payload: IUploadRequestPayload) => {
    const formData = new FormData();

    const { file_upload, ...otherPayload } = payload;

    if (file_upload) {
      const files = Array.isArray(file_upload) ? file_upload : [file_upload];
      files.forEach((file) => {
        formData.append('file_upload', file);
      });
    }

    Object.entries(otherPayload).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    const response = await POST<IUploadResponsePayload>({
      url: BEBOT.UPLOAD.CREATE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  const getURL = async (payload: IGetUrlRequestPayload) => {
    const response = await GET<IFilesResponse>({
      url: BEBOT.UPLOAD.GET_URL,
      params: {
        file_id: payload.file_id,
        page: payload.page || 1,
        limit: payload.limit || 10,
      },
    });

    return response.data;
  };

  const getUrlQuery = ({
    payload,
    queryKey = ['getUrl'],
    enabled = true,
  }: {
    payload: IGetUrlRequestPayload;
    queryKey?: string[];
    enabled?: boolean;
  }) => {
    const isValidPayload = !!payload.file_id;

    const { data } = useQuery({
      queryKey,
      queryFn: () => getURL(payload),
      enabled: enabled && isValidPayload,
      // staleTime: 30 * 60 * 1000, // 30 minutes
    });

    return {
      apiResponse: data,
    };
  };

  return {
    getUrlQuery,
    upload,
    getURL,
  };
};
