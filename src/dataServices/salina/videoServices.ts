/* eslint-disable no-underscore-dangle */
import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

type VideoDetailsPayload = {
  _id: string;
  video_source?: string;
  created_by?: string;
  updated_by?: string;
  process_status?: string;
};

type ReprocessLinkPayload = {
  process_id: string;
};

export const videoServices = () => {
  const getVideoDetails = async (
    payload: VideoDetailsPayload,
    // signal?: AbortSignal,
  ) => {
    const transformedPayload = transformPayload(payload);
    const response = await GET<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_INFO,
      params: {
        token: transformedPayload,
      },
      // signal,
    });

    return response.data;
  };

  const getVideoDetailsQuery = ({
    payload,
    enabled = true,
    refetchInterval,
    retry = 3,
  }: {
    payload: VideoDetailsPayload;
    enabled?: boolean;
    refetchInterval?: number | false;
    retry?: number;
  }) => {
    return useQuery<ITranscribeSchemaResponseSchema, Error>({
      queryKey: ['video_details', { id: payload._id }],
      queryFn: () => getVideoDetails(payload),
      enabled,
      refetchInterval,
      retry,
    });
  };

  const reprocessLink = async (payload: ReprocessLinkPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.REPROCESS_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return { getVideoDetails, getVideoDetailsQuery, reprocessLink };
};
