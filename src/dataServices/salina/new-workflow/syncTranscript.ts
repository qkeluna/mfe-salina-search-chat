import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  ISyncTranscriptionRequestSchema,
  IUpdateSentenceRequest,
  IUpdateSentenceResponse,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET, POST } = useAxios();

interface IUpdateTimestampPayload {
  _id: string;
  segment_idx: number;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
}

interface IUpdateTranscriptPayload {
  process_id: string;
  remove_tags?: string[];
  transcribe_timestamps?: IUpdateTimestampPayload[];
}

interface IUpdateTranslationPayload {
  process_id: string;
  language_code: string;
  google_translated_timestamps?: any[];
  gpt_translated_timestamps?: any[];
  sieve_translated_timestamp?: any[];
}

const syncTranscript = () => {
  const getTranscript = async (payload: ISyncTranscriptionRequestSchema) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET({
      url: SALINA.NEW_WORKFLOW.SYNC_TRANSCRIPTION,
      params: {
        token: transformedPayload,
      },
    });

    return {
      ...(response.data as any).data,
      pagination: { ...(response.data as any).meta.pagination },
    };
  };

  const updateTranscript = async (payload: IUpdateTranscriptPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.SYNC.UPDATE,
      data: {
        token: transformedPayload,
      },
    });

    return response;
  };

  const updateTranslation = async (payload: IUpdateTranslationPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST({
      url: SALINA.TRANSCRIBE.SYNC.TRANSLATION.UPDATE,
      params: {
        token: transformedPayload,
      },
    });

    return response;
  };

  const updateSentence = async (payload: IUpdateSentenceRequest) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<IUpdateSentenceResponse>({
      url: SALINA.TRANSCRIPT.POST.UPDATE_SENTENCE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    updateTranscript,
    updateTranslation,
    getTranscript,
    updateSentence,
  };
};

export default syncTranscript;
