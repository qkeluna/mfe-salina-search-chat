import {
  ChapterGetResponseSchema,
  ChapterPostResponseSchema,
  CommonServerResponseSchema,
  CreateProcessIdRequestPayload,
  DocumentGetResponseSchema,
  GenerateSummaryRequestSchema,
  StreamUrlRequest,
  StreamUrlResponseSchema,
  SyncTranscriptionRequestSchema,
  TranscribeExportRequestSchema,
  TranscribeGetRequestSchema,
  TranscribeGetResponseSchema,
  TranscribeSchema,
  TranscribeSchemaResponseSchema,
  TranscribeTimestampIdiom,
  TranscribeTimestampIdiomResponseSchema,
  TranscribeTimestampSentence,
  TranscribeWordTimestamp,
  TranscriptTimestamps,
  TranslatedTranscriptResponseSchema,
  UpdateSegmentSchema,
  UpdateSentenceRequestSchema,
  UpdateSentenceResponseSchema,
  UpdateTimestampSchema,
  UrlMedaDataSchemaResponse,
  UrlMetadataSchema,
  abortUploadRequestPayload,
  sharePayload,
  transcribeWords,
} from '@/schema/salina';
// import { IWordSegments } from '@/zustand/stores/videoStore';
import { z } from 'zod';

export type ITranscriptTimestamps = z.infer<typeof TranscriptTimestamps>;

export type ITranscribeWordTimestamps = z.infer<typeof TranscribeWordTimestamp>;

export type ITranslatedCloseCaption = Omit<ITranscriptTimestamps, 'proofread'>;

export type ITranscriptWordsTimestamps = z.infer<typeof transcribeWords>;

export type ITranscribeSchema = z.infer<typeof TranscribeSchema>;

export type ITranslatedTranscriptResponseSchema = z.infer<
  typeof TranslatedTranscriptResponseSchema
>;

export type ITranscribeSchemaResponseSchema = z.infer<
  typeof TranscribeSchemaResponseSchema
>;

export type IStreamUrlResponseSchema = z.infer<typeof StreamUrlResponseSchema>;

export type IStreamUrlRequest = z.infer<typeof StreamUrlRequest>;
export type IUrlMedaDataResponseSchema = z.infer<
  typeof UrlMedaDataSchemaResponse
>;
export type IUrlMetadata = z.infer<typeof UrlMetadataSchema>;

export type ITranscribeExportRequest = z.infer<
  typeof TranscribeExportRequestSchema
>;

export type ISharePayload = z.infer<typeof sharePayload>;
export type ITranscribeGetRequest = z.infer<typeof TranscribeGetRequestSchema>;

export type ITranscribeGetResponse = z.infer<
  typeof TranscribeGetResponseSchema
>;

export type IUpdateTimestamp = z.infer<typeof UpdateTimestampSchema>;
export type IUpdateSegment = z.infer<typeof UpdateSegmentSchema>;

export type HandleQueryType = {
  platform?: 'bebot' | 'salina' | 'kurii';
  file_id: string;
  chat_room_id: string;
  isGenerateImage: boolean;
  mode?: 'short_summarize' | 'summarize' | 'outline' | 'premise' | 'search';
  message?: string;
  agent_name?: string;
  transcribed_id?: string;
  video_source?: string;
  file_type?: string;
  is_suggest_reply: boolean;
  endpoint?: string;
  access_token?: string;
  project_id?: string;
  keepSidebarOpen?: boolean;
  worknote_id?: string; // ✅ Specific worknote ID to edit
};

export type ICreateProcessIdRequestPayload = z.infer<
  typeof CreateProcessIdRequestPayload
>;

export type ICreateProcessIdResponsePayload = {
  process_id: string;
};

export type ICreateUploadLinksRequestPayload = {
  chunk_size?: number;
  process_id: string;
  extension: string;
  file_size?: number;
};

export type ICreateUploadLinksResponsePayload = {
  success: boolean;
  server_response: string;
  upload_id: string | null;
  presigned_url: string[];
  is_multipart: boolean;
};

export type ICreateUploadLinksResponse = {
  success: boolean;
  server_response: string;
  upload_id: string | null;
  presigned_url: string[];
  is_multipart: boolean;
};

export interface IPart {
  PartNumber: number;
  ETag: string;
}

export interface ICompleteUploadRequestPayload {
  process_id: string;
  upload_id: string;
  parts: IPart[];
}

export interface ICompleteUploadResponse {
  success: boolean;
}

export interface IProcessVideoRequestPayload {
  process_id: string;
}

export interface IProcessVideoResponse {
  success: boolean;
  data: {
    presigned_url: {
      raw: string;
      converted: string;
    };
    file_name: string;
  };
}

export type IGetLinks = {
  process_id: string;
  file_type: string;
};

export type IGetLinksResponse = {
  data: {
    presigned_urls: {
      converted: string;
      raw: string;
    };
    file_name: string;
  };
  success: boolean;
};

export type IPushAudioToSieveRequestPayload = {
  url: string;
  process_id: string;
};

export type IAbortUploadRequestPayload = z.infer<
  typeof abortUploadRequestPayload
>;

export type ITranscribedIdiomsResponse = z.infer<
  typeof TranscribeTimestampIdiomResponseSchema
>;

export type ITranscribedSentence = z.infer<typeof TranscribeTimestampSentence>;

export type ITranscribedIdiom = z.infer<typeof TranscribeTimestampIdiom>;

export type ICommonServerResponseSchema = z.infer<
  typeof CommonServerResponseSchema
>;

export type IChapterGetResponse = z.infer<typeof ChapterGetResponseSchema>;
export type IChapterPostResponse = z.infer<typeof ChapterPostResponseSchema>;
export type IGenerateSummaryRequestSchema = z.infer<
  typeof GenerateSummaryRequestSchema
>;
export type ISyncTranscriptionRequestSchema = z.infer<
  typeof SyncTranscriptionRequestSchema
>;

export type IPDFMarkdownGetResponse = z.infer<typeof DocumentGetResponseSchema>;

export type IUpdateSentenceRequest = z.infer<
  typeof UpdateSentenceRequestSchema
>;

export type IUpdateSentenceResponse = z.infer<
  typeof UpdateSentenceResponseSchema
>;
