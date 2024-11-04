import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IBuboyAbortUploadRequestPayload,
  IBuboyAbortUploadResponsePayload,
  IBuboyCompleteUploadRequestPayload,
  IBuboyCompleteUploadResponsePayload,
  IBuboyPresignedUrlRequestPayload,
  IBuboyPresignedUrlResponsePayload,
  IBuboyUploadUrlRequestPayload,
  IBuboyUploadUrlResponsePayload,
} from '@/lib/typings/IBuboyUpload';
import { BUBOY } from '@/shared/endpoints/endpoints';
import axios from 'axios';

const { GET, POST } = useAxios();

export const buboyFileUploadService = () => {
  const getUploadUrl = async (payload?: IBuboyUploadUrlRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IBuboyUploadUrlResponsePayload>({
      url: BUBOY.FILES.UPLOAD_URL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const completeUpload = async (
    payload?: IBuboyCompleteUploadRequestPayload
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<IBuboyCompleteUploadResponsePayload>({
      url: BUBOY.FILES.COMPLETE_UPLOAD,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getPresignedUrl = async (payload: IBuboyPresignedUrlRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<IBuboyPresignedUrlResponsePayload>({
      url: BUBOY.FILES.PRESIGNED_URL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const abortUpload = async (payload: IBuboyAbortUploadRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<IBuboyAbortUploadResponsePayload>({
      url: BUBOY.FILES.ABORT_UPLOAD,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const promisedUploadRequest = async (url: string, file: any) => {
    try {
      const response = await axios.put(`${url}`, file, {
        headers: {
          'Content-Type': 'application/binary',
        },
      });

      if (response.headers) {
        return response.headers.etag;
      }
      throw new Error('No ETag found in response headers');
    } catch (err: unknown) {
      throw new Error((err as Error).message);
    }
  };

  return {
    getUploadUrl,
    completeUpload,
    getPresignedUrl,
    abortUpload,
    promisedUploadRequest,
  };
};
