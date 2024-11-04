/* eslint-disable @typescript-eslint/naming-convention */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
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

    const { file_upload, ...transformpayload } = payload;

    const transformedPayload = transformPayload({
      ...transformpayload,
      // logs_parameter: payload.logs_parameter,
      // platform: payload.platform,
      // chat_room_id: payload.chat_room_id,
    });

    formData.append('token', transformedPayload);

    Array.from(file_upload).forEach((file) => {
      formData.append('file_upload[]', file);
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
    const transformedPayload = transformPayload(payload);

    const response = await GET<IFilesResponse>({
      url: BEBOT.UPLOAD.GET_URL,
      params: { token: transformedPayload },
    });

    // console.log(transformedPayload);
    // console.log(response.data);
    return response.data;
  };

  const getUrlQuery = ({
    payload,
    queryKey = ['getUrl'],
    enabled,
  }: {
    payload: IGetUrlRequestPayload;
    queryKey?: string[];
    enabled?: boolean;
  }) => {
    const { data } = useQuery({
      queryKey,
      queryFn: () => getURL(payload),
      enabled,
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
