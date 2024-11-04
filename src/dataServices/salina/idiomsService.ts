import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ITranscribedIdiomsResponse,
  ICommonServerResponseSchema,
} from '@/lib/typings/ISalina';
import { NEW_WORKFLOW, SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

type SentencesPayloadType = {
  process_id: string;
  current_timestamp?: string;
  timestamp_min_range?: number;
  page?: number;
  limit?: number;
};

export type TranslatedSentencePayloadType = {
  target_translation_iso_code: string;
  translated_by: string;
} & SentencesPayloadType;

type TranscriptAnylyzerPayloadType = {
  process_id: string;
  type: 'idiom' | 'sentence';
  language_code?: string;
  model?: string;
};

type GetSentenceProps = {
  url: string;
  process_id: string;
};
type ReprocessSuggestedCorrectionPayload = {
  process_id: string;
  language_code: string;
  model: string;
  sentence_idx: number;
  idiom_idx: number;
};

export const useIdiomServices = () => {
  const getSentence = async (payload: SentencesPayloadType) => {
    const parseToken = transformPayload(payload);

    const response = await GET<ITranscribedIdiomsResponse>({
      url: SALINA.TRANSCRIPT.GET.SENTENCES,
      params: {
        token: parseToken,
      },
    });

    return response.data;
  };

  const getSentenceQuery = ({
    payload,
    enabled,
    refetchInterval,
    queryKey = ['idiom_sentence'],
  }: {
    payload: SentencesPayloadType;
    enabled?: boolean;
    refetchInterval?: number | false;
    queryKey?: any[];
  }) => {
    return useQuery({
      queryKey,
      queryFn: () => getSentence(payload),
      enabled,
      refetchInterval,
      retry: 0,
      keepPreviousData: true,
    });
  };

  const getSentenceQueryData = ({
    payload,
    enabled,
    refetchInterval,
    queryKey = ['idiom_sentence'],
  }: {
    payload: SentencesPayloadType;
    enabled?: boolean;
    refetchInterval?: number | false;
    queryKey?: any[];
  }) => {
    const { data, isLoading, refetch, error } = useQuery({
      queryKey,
      queryFn: () => getSentence(payload),
      enabled,
      refetchInterval,
      retry: 0,
      keepPreviousData: true,
    });

    return {
      response: data,
      isLoading,
      refetch,
      error,
    };
  };

  const transcriptAnalyzer = async (payload: TranscriptAnylyzerPayloadType) => {
    const parsedToken = transformPayload(payload);

    const response = await POST<ICommonServerResponseSchema>({
      url: SALINA.TRANSCRIPT.POST.TRANSCRIPT_ANALYZER,
      data: {
        token: parsedToken,
      },
    });

    return response.data;
  };

  const reprocessSuggestedCorrection = async (
    payload: ReprocessSuggestedCorrectionPayload,
  ) => {
    const parsedToken = transformPayload(payload);

    const response = await POST<ICommonServerResponseSchema>({
      url: SALINA.TRANSCRIPT.POST.REPROCESS_SUGGETED_CORRECTION,
      data: {
        token: parsedToken,
      },
    });

    return response.data;
  };

  const generateSentence = async (payload: GetSentenceProps) => {
    const parsedToken = transformPayload(payload);

    const response = await POST<ICommonServerResponseSchema>({
      url: NEW_WORKFLOW.push,
      data: {
        token: parsedToken,
      },
    });

    return response.data;
  };

  const getTranslatedSentence = async (
    payload: TranslatedSentencePayloadType,
  ) => {
    const parseToken = transformPayload(payload);

    const response = await GET<ITranscribedIdiomsResponse>({
      url: SALINA.TRANSCRIPT.GET.TRANSLATED_SENTENCE,
      params: {
        token: parseToken,
      },
    });

    return response.data;
  };

  return {
    reprocessSuggestedCorrection,
    getSentenceQueryData,
    getTranslatedSentence,
    generateSentence,
    getSentence,
    getSentenceQuery,
    transcriptAnalyzer,
  };
};
