import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ISharePayload, ITranscribeGetResponse } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

export const useShareTranscribe = () => {
  const generateShare = async (payload: ISharePayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.GENERATE_SHARE_LINK,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getShareDetailsDao = async (payload: string) => {
    const transformedPayload = transformPayload({ share_id: payload });

    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.GET_SHARE_DETAILS,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getShareDetails = ({
    payload,
    enabled,
    retry = 3,
  }: {
    payload: string;
    enabled: boolean;
    retry?: number;
  }) => {
    return useQuery<any, Error>(
      ['video_share_details', payload],
      () => getShareDetailsDao(payload),
      { enabled, retry },
    );
  };

  const getTranscribeShareDao = async (payload: {
    token: string;
    current_timestamp?: string;
    timestamp_min_range?: number;
  }) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<ITranscribeGetResponse>({
      url: SALINA.TRANSCRIBE.GET_TRANSCRIBE_SHARE,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getTranscribeShare = (payload: {
    token: string;
    current_timestamp?: string;
    timestamp_min_range?: number;
  }) => {
    return useQuery<any, Error>(
      ['transcribe_share_details', payload],
      () => getTranscribeShareDao(payload),
      { staleTime: Infinity },
    );
  };

  return {
    generateShare,
    getShareDetails,
    getTranscribeShare,
  };
};
