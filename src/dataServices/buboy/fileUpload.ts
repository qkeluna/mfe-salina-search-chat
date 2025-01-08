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

/**
 * Creates a service for handling file uploads.
 * @returns {Object} An object containing methods for file upload operations.
 */
export const buboyFileUploadService = () => {
  /**
   * Retrieves the upload URL.
   * @param {IBuboyUploadUrlRequestPayload} [payload] - The request payload for getting the upload URL.
   * @returns {Promise<IBuboyUploadUrlResponsePayload>} The response containing the upload URL.
   */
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

  /**
   * Completes the file upload process.
   * @param {IBuboyCompleteUploadRequestPayload} [payload] - The request payload for completing the upload.
   * @returns {Promise<IBuboyCompleteUploadResponsePayload>} The response confirming the upload completion.
   */
  const completeUpload = async (
    payload?: IBuboyCompleteUploadRequestPayload,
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

  /**
   * Gets a presigned URL for file upload.
   * @param {IBuboyPresignedUrlRequestPayload} payload - The request payload for getting the presigned URL.
   * @returns {Promise<IBuboyPresignedUrlResponsePayload>} The response containing the presigned URL.
   */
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

  /**
   * Aborts an ongoing file upload.
   * @param {IBuboyAbortUploadRequestPayload} payload - The request payload for aborting the upload.
   * @returns {Promise<IBuboyAbortUploadResponsePayload>} The response confirming the upload abortion.
   */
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

  /**
   * Performs the upload request to the specified URL.
   * @param {string} url - The URL to upload the file to.
   * @param {any} file - The file to be uploaded.
   * @returns {Promise<string>} The ETag from the response headers.
   * @throws {Error} If the upload fails or ETag is not found.
   */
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
