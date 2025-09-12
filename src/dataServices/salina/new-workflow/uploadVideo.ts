/* eslint-disable consistent-return */
/* eslint-disable no-plusplus */
import { useAxios } from '@/hooks/useAxios';
import {
  ICreateProcessIdRequestPayload,
  ICreateProcessIdResponsePayload,
  ICreateUploadLinksRequestPayload,
  ICreateUploadLinksResponse,
  IGetLinks,
  IGetLinksResponse,
} from '@/lib/typings/ISalina';
import { IPart } from '@/lib/typings/IUpload';
import { BEBOT, NEW_WORKFLOW, SALINA } from '@/shared/endpoints/endpoints';
import { IWaveform } from '@/zustand/stores/videoStore';
import axios from 'axios';
import { useMutation, useQuery } from 'react-query';

type ICompeteUploadRequestPayload = {
  process_id: string;
  upload_id: string;
  parts: IPart[];
};

type ICompleteUploadResponse = {
  success: boolean;
};

export type IAbortUploadRequestPayload = {
  upload_id: string;
  process_id: string;
};

type PushJobPayload = {
  process_id: string;
  url: string;
  file_id?: string;
  chat_room_id?: string;
  file_size?: number;
  type?: string;
};

type PushJobReprocessPayload = {
  process_id: string;
  url: string;
  diarized: boolean;
  file_id: string;
  chat_room_id?: string;
};

type UploadThumbnailPayload = {
  thumbnail?: string;
} & ICreateUploadLinksRequestPayload;

type UploadVideoFilePayload = {
  transcription_id: string;
  file_size: number;
  platform: string;
  file: {
    type: string;
    transcription_name: string;
  };
};

type UploadVideoFileResponse = {
  data: {
    file_id: string;
    chat_room_id: string;
  };
  server_response: string;
  success: boolean;
};

const { GET, POST, DELETE } = useAxios();

export const useUploadVideo = () => {
  const createProcessId = async (payload: ICreateProcessIdRequestPayload) => {
    const response = await POST<ICreateProcessIdResponsePayload>({
      url: SALINA.NEW_WORKFLOW.CREATE_PROCESS_ID,
      data: payload,
    });
    return response.data;
  };

  const createProcessIdMutation = () => {
    return useMutation({
      mutationFn: createProcessId,
    });
  };

  const getUploadLinks = async (payload: ICreateUploadLinksRequestPayload) => {
    // const transformedPayload = transformPayload(payload);
    const response = await GET<ICreateUploadLinksResponse>({
      url: SALINA.NEW_WORKFLOW.UPLOAD_VIDEO,
      params: payload,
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

  const getVideoLinksDao = async (payload: IGetLinks) => {
    const response = await GET<IGetLinksResponse>({
      url: SALINA.NEW_WORKFLOW.GET_FILE_URL,
      params: payload,
    });
    return response.data;
  };

  const getVideoLinks = ({
    payload,
    retry = 3,
  }: {
    payload: IGetLinks;
    retry?: number;
  }) => {
    return useQuery<IGetLinksResponse, Error>(
      ['chatrooms', payload],
      () => getVideoLinksDao(payload),
      {
        cacheTime: Infinity,
        staleTime: Infinity,
        retry,
        enabled: !!payload.process_id,
      },
    );
  };

  const getVideoLinksMutation = () => {
    return useMutation({
      mutationFn: getVideoLinksDao,
    });
  };

  const generateWaveform = async (file_url: string) => {
    const response = await POST<IWaveform>({
      url: SALINA.NEW_WORKFLOW.GET_JSON_WAVEFORM,
      body: {
        file: file_url,
      },
    });
    return response.data;
  };

  const pushAudioToSieve = async (payload: PushJobPayload) => {
    // const transformedPayload = transformPayload({
    //   url: file_url,
    //   process_id,
    // });

    // const formData = new FormData();
    // formData.append('token', transformedPayload);

    const updatedPayload = {
      ...payload,
      transcriber: 'assemblyai',
      diarized: true,
    };

    const response = await POST<{
      success: boolean;
      server_response: string;
      data: {
        file_id: string;
        chat_room_id: string;
        process_id: string;
      };
    }>({
      url: SALINA.NEW_WORKFLOW.PUSH,
      // params: {
      //   token: transformedPayload,
      // },

      data: updatedPayload,
    });

    return response.data;
  };

  const reprocessSievePush = async (payload: PushJobReprocessPayload) => {
    const updatedPayload = {
      ...payload,
      transcriber: 'assemblyai',
    };

    const response = await POST<any>({
      url: NEW_WORKFLOW.PUSH_REPROCESS,
      data: updatedPayload,
    });
    return response.data;
  };

  const CompleteUploadRequest = async (
    payload: ICompeteUploadRequestPayload,
  ) => {
    const response = await POST<ICompleteUploadResponse>({
      url: SALINA.NEW_WORKFLOW.COMPLETE_UPLOAD,
      data: payload,
    });
    return response.data;
  };

  const abortUpload = async (payload: IAbortUploadRequestPayload) => {
    const response = await DELETE({
      url: SALINA.NEW_WORKFLOW.ABORT_UPLOAD,
      params: payload,
    });
    return response.data;
  };

  const base64ToFile = (base64String: string) => {
    const replacedBase64String = base64String.replace(
      'data:image/jpeg;base64,',
      '',
    );

    // Convert Base64 string to a Blob
    const byteCharacters = atob(replacedBase64String);
    const byteNumbers = new Uint8Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const blob = new Blob([byteNumbers], { type: 'image/jpeg' });

    // Create a File object from the Blob
    const file = new File([blob], 'image.jpeg', { type: 'image/jpeg' });

    // Log the result

    return file;
  };

  const useUploadVideoThumbnail = async (payload: UploadThumbnailPayload) => {
    const { thumbnail, ...rest } = payload;

    const response = await getUploadLinks(rest);

    const responseFile = base64ToFile(payload.thumbnail as string);

    try {
      const responseApi = await axios.put(
        `${response?.presigned_url[0]}`,
        responseFile,
        {
          headers: {
            'Content-Type': 'application/binary',
          },
        },
      );

      return responseApi;
    } catch (error) {
      console.error(error);
    }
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
    reprocessSievePush,
    createProcessIdMutation,
    getVideoLinksDao,
    createProcessId,
    getUploadLinks,
    getVideoLinks,
    generateWaveform,
    pushAudioToSieve,
    CompleteUploadRequest,
    getVideoLinksMutation,
    abortUpload,
    useUploadVideoThumbnail,
    promisedUploadRequest,
    uploadVideoFileMutaion,
  };
};
