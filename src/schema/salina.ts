import { z } from 'zod';
import { scrapedLinkSchema } from './bebot';
import {
  ResponseMetaPaginationSchema,
  ResponseMetaSchema,
  ResponseSchema,
} from './common';

export const TranscribeWordTimestamp = z.object({
  confidence: z.number(),
  timestamp_start: z.string(),
  timestamp_end: z.string(),
  timestamp_text: z.string(),
  word_segment_idx: z.number(),
  _id: z.string().optional(),
});

export const TranscriptTimestamps = z.object({
  _id: z.string().optional(),
  proofread: z.boolean(),
  segment_idx: z.number().nullable(),
  timestamp_cpl: z.number(),
  timestamp_cpm: z.number(),
  timestamp_wpm: z.number(),
  timestamp_cps: z.number(),
  timestamp_wps: z.number(),
  timestamp_end: z.string(),
  timestamp_start: z.string(),
  timestamp_text: z.string(),
  isPendingUpdate: z.boolean().optional(),
  transcription_segment: z.number().optional(),
  words: z.array(TranscribeWordTimestamp).optional(),
});

export const TranscribeProgressBar = z.object({
  percentDone: z.string(),
  speed: z.string(),
  percentDoneAsNumber: z.number(),
});

export const TranscribeYTDownloadProgressBar = z.object({
  downloaded_bytes: z.number(),
  total_bytes: z.number(),
  estimated_time_finished: z.string(),
  percentDoneAsNumber: z.number(),
  percentDone: z.string(),
  speed_bytes: z.number(),
  processing_time: z.number(),
});

export const transcribeWords = z.object({
  word_segment_idx: z.number(),
  timestamp_text: z.string(),
  timestamp_start: z.string(),
  timestamp_end: z.string(),
});

export const chatHistoryRequestSchema = z.object({
  chat_room_id: z.string(),
  agent_id: z.string().optional(),
  sort: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const sourcesSchema = z.array(
  z
    .object({
      title: z.string(),
      file_id: z.string(),
      transcribed_id: z.string(),
      page_numbers: z.array(z.number()),
      links: z.array(z.string()),
      feedback: z.string().nullable(),
      is_agent_selected: z.boolean(),
    })
    .optional(),
);

export const chatHistorySchema = z.object({
  _id: z.string(),
  date_updated: z.string(),
  date_created: z.string(),
  chatroom_id: z.string(),
  role: z.enum(['assistant', 'user']),
  user_id: z.string(),
  file_id: z.string(),
  content: z.string(),
  suggested_replies: z.array(z.string()),
  is_context_cleared: z.boolean().nullable(),
  is_summary: z.boolean().nullable(),
  usage: z.object({
    prompt_tokens: z.number(),
    total_tokens: z.number(),
    completion_tokens: z.number(),
    model: z.string(),
  }),
  agent_name: z.array(z.string().or(z.array(z.string()))),
  image_url: z.string().nullable(),
  error_message: z.string().nullable(),
  selected_focus: z.string(),
  sources: sourcesSchema,
  feedback: z.boolean().nullable(),
  is_agent_selected: z.boolean(),
  scraped_links: z.array(scrapedLinkSchema).optional(),
  files: z
    .array(
      z.object({
        file_name: z.string(),
        file_size: z.number(),
        file_type: z.string(),
        title: z.string().optional(),
        publisher: z.string().optional(),
        date_published: z.string().optional(),
        image_link: z.string().optional(),
      }),
    )
    .optional(),
  agent: z.any(),
});

export const chatHistoryResponseSchema = z.object({
  data: z.array(chatHistorySchema),
  file_id: z.object({
    $oid: z.string(),
  }),
  meta: z.object({ pagination: ResponseMetaPaginationSchema }),
});

export const TranscribeSchema = z.object({
  _id: z.string(),
  video_source: z.string(),
  file_type: z.string(),
  upload_file_type: z.string().optional(),
  file_size_in_bytes: z.number().nullable(),
  length_duration: z.union([z.string().nullable(), z.number().nullable()]),
  current_process: z.string().optional(),
  chapterization: z.string().optional(),

  time_processed: z.number().nullable().optional(),
  upload_speed_per_sec: z.number().nullable().optional(),
  yt_time_processed: z.number().nullable().optional(),
  translation_time_process: z.number().nullable().optional(),
  render_time: z.number().nullable().optional(),
  total_processed_time: z.number().nullable().optional(),
  is_manual: z.boolean(),

  estimated_time_processed: z.number().nullable().optional(),
  estimated_upload_speed_per_sec: z.number().nullable().optional(),
  estimated_yt_time_processed: z.number().nullable().optional(),
  estimated_translation_time_process: z.number().nullable().optional(),
  estimated_render_time: z.number().nullable().optional(),

  transcript_detected_iso_code: z.string().optional(),
  transcription_name: z.string(),
  transcribe_content: z.string().nullable().optional(),
  transcribe_timestamps: z.array(TranscriptTimestamps).nullable().optional(),
  transcribe_language: z.string().nullable(),
  proofread_timestamps_count: z.number(),
  timestamps_length: z.number(),

  process_status: z.string(),
  progress_bar: TranscribeProgressBar,

  date_created: z.date().nullable().or(z.string()),
  date_updated: z.date().nullable().or(z.string()),
  created_by: z.string(),
  updated_by: z.string().nullable(),

  translations_count: z.number(),
  is_transcoding_finished: z.boolean().nullable(),
  is_youtube_cc: z.boolean().nullable(),
  yt_download_progress_bar: TranscribeYTDownloadProgressBar.nullable(),

  folder_id: z.string().optional(),
  error_status: z.string().optional(),
  tags: z.array(z.any()).optional().nullable(),
  summary_transcribe_content: z.string().optional().nullable(),

  transcribe_word_timestamps: z.array(transcribeWords),
  download_speed_in_bytes: z.number(),
  upload_speed_in_bytes: z.number(),

  manual_transcribe_timestamps: z.any(),
  manual_transcribe_content: z.string(),

  description: z.string().optional(),

  translations: z.array(
    z.object({ language: z.string(), models: z.array(z.string()) }),
  ),
});

export const TranscribeSchemaResponseSchema = z.object({
  data: z.array(TranscribeSchema),
  success: z.boolean(),
  server_response: z.string(),
  meta: z.object({ pagination: ResponseMetaPaginationSchema }),
});

export const StreamUrlResponse = z.object({
  stream_audio_dat_file_url: z.string(),
  stream_audio_path_url: z.string(),
  stream_audio_signature_url: z.string(),
  stream_video_url: z.string(),
});

export const TranslatedTranscriptSchema = z.object({
  _id: z.string(),
  transcribe_id: z.string(),
  origin_translation_iso_code: z.string(),
  target_translation_iso_code: z.string(),
  date_created: z.date().nullable().or(z.string()),
  date_updated: z.date().nullable().or(z.string()),
  created_by: z.string(),
  updated_by: z.string().nullable().optional(),
  progress_bar: TranscribeProgressBar.nullable().optional(),
  translations: z.array(z.string()),
  translated_by: z.string(),
  translated_timestamps: z.array(TranscriptTimestamps).nullable().optional(),
  time_processed: z.number().nullable().optional(),
});

export const TranslatedTranscriptResponseSchema = z.object({
  data: z.array(TranslatedTranscriptSchema),
  success: z.boolean(),
  server_response: z.string(),
  meta: z.object({ pagination: ResponseMetaPaginationSchema }),
});

export const StreamUrlResponseSchema = ResponseSchema.omit({
  data: true,
}).extend({
  data: z.array(StreamUrlResponse),
});

export const StreamUrlRequest = z.object({
  process_id: z.string().optional(),
});

export const TranscribeExportRequestSchema = z.object({
  process_id: z.string().nullable().optional(),
  type: z.enum(['srt', 'vtt', 'txt']),
  translated_by: z.enum(['yandex', 'google', 'gpt']).optional(),
  origin_translation_iso_code: z.string().optional(),
  target_translation_iso_code: z.string().optional().nullable(),
});

export const sharePayload = z.object({
  process_id: z.string().optional(),
  translations: z.any(),
});

export const TranscribeGetRequestSchema = z.object({
  folder_id: z.string().optional(),
  _id: z.string().optional(),
  transcription_name: z.string().optional(),
  source: z.string().optional(),
  original_language: z.array(z.string()).optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sort: z.string().optional(),
  video_source: z.string().optional(),
  created_by: z.string().optional(),
  updated_by: z.string().optional(),
  process_status: z.string().optional(),
  current_timestamp: z.string().optional(),
  timestamp_min_range: z.number().optional(),
  timestamp_page: z.number().optional(),
  timestamp_page_limit: z.number().optional(),
  token: z.string().optional(),
});

export const TranscribeGetResponseSchema = ResponseSchema.omit({
  data: true,
}).extend({
  data: z.array(TranscribeSchema),
  meta: ResponseMetaSchema,
});

export const UpdateTimestampSchema = z.object({
  process_id: z.string().optional(),
  segment_idx: z.number().nullable(),
  timestamp_text: z.string().nullable().optional(),
  timestamp_start: z.string().nullable().optional(),
  timestamp_end: z.string().nullable().optional(),
  is_edited: z.boolean().optional(),
  isMaxCharPerSec: z.boolean().optional(),
  translated_by: z.string().optional(),
  target_translation_iso_code: z.string().optional().nullable(),
  origin_translation_iso_code: z.string().optional().nullable(),
});

export const UpdateSegmentSchema = z.object({
  process_id: z.string(),
  segment_id: z.string(),
  segment_text: z.string().optional(),
  translated_by: z.string().optional(),
  language_code: z.string().optional(),
  timestamp_start: z.string().optional(),
  timestamp_end: z.string().optional(),
});

export const UrlMetadataSchema = z.object({
  duration: z.number().optional(),
  is_live: z.boolean(),
  was_live: z.boolean(),
  filesize_approx: z.number().optional(),
});

export const UrlMedaDataSchemaResponse = z.object({
  data: UrlMetadataSchema,

  message: z.string(),
  success: z.boolean(),
});

export const CreateProcessIdRequestPayload = z.object({
  file_size: z.number(),
  transcription_name: z.string(),
  duration_in_seconds: z.number(),
});

export const abortUploadRequestPayload = z.object({
  upload_id: z.string(),
  process_id: z.string(),
});

export const UploadFileSchema = z.object({
  file_size: z.number(),
  transcription_name: z.string(),
  duration_in_seconds: z.number(),
  chunk_size: z.number().optional(), // optional / include if file is greater than 5mb /  file size in bytes / minimum chunk size is 5mb)
});
export const TranscribeTimestampSegment = z.object({
  _id: z.string(),
  segment_idx: z.number(),
  timestamp_start: z.string(),
  timestamp_end: z.string(),
  timestamp_text: z.string(),
  transcribe_word_timestamps: z.array(TranscribeWordTimestamp),
  start_index: z.number(),
  end_index: z.number(),
});

export const TranscribeTimestampIdiom = z.object({
  sentence: z.string(),
  fos: z.string(),
  figures_of_speech_meaning: z.string(),
  translated_idiom: z.string(),
  suggested_correction: z.string().nullable(),
  chunk_number: z.number(),
  start_index: z.number(),
  end_index: z.number(),
  figure_of_speech_type: z.string(),
  translated_sentence: z.string(),
  translated_fos: z.string(),
  translated_start_index: z.number(),
  translated_end_index: z.number(),
  replace_start: z.number(),
  replace_end: z.number(),
  translated_source: z.string(),
  reference: z.number(),
  ref_num: z.number(),
  status: z.string(),
});

export const TranscribeTimestampSentence = z.object({
  sentence_idx: z.number(),
  timestamp_start: z.string(),
  timestamp_end: z.string(),
  chapter: z.number(),
  sentence: z.string(),
  segments: z.array(TranscribeTimestampSegment),
  idioms: z.array(TranscribeTimestampIdiom).optional(),
  status: z.string(),
});

export const CommonServerResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
});

// export const TranscribeTimestampIdiomResponseSchema = z.object({
//   data: z.object({
//     _id: z.string(),
//     transcribe_timestamps: z.array(TranscribeTimestampSentence),
//   }),

//   meta: z.object({
//     total_segment_number: z.number(),
//     timestamp_min_range: z.number(),
//     current_timestamp_start: z.string(),
//     timestamp_end: z.string(),
//   }),
// });

export const TranscribeTimestampIdiomResponseSchema =
  CommonServerResponseSchema.extend({
    data: z.object({
      _id: z.string(),
      idioms_available: z.boolean(),
      language: z.string(),
      language_code: z.string(),
      transcribe_timestamps: z.array(TranscribeTimestampSentence),
    }),
    meta: z.object({
      total_segment_number: z.number(),
      timestamp_min_range: z.number(),
      current_timestamp_start: z.string(),
      timestamp_end: z.string(),
    }),
  });

export const ChapterizationSchema = z.object({
  chapter: z.string(),
  timestamp: z.string(),
});

export const ChapterGetResponseSchema = CommonServerResponseSchema.extend({
  data: z.object({
    chapterization: z.array(ChapterizationSchema),
    chapterization_status: z.boolean(),
  }),
});

export const ChapterPostResponseSchema = z.object({
  data: z.array(z.unknown()),
  message: z.string(),
  success: z.boolean(),
});

export const GenerateSummaryRequestSchema = z.object({
  transcribed_id: z.string(),
  user_id: z.string(),
  chat_room_id: z.string(),
  messages: z.string(),
  remaining_tokens: z.number(),
  model: z.string(),
  youtube_link: z.string().optional(),
  platform: z.string(),
});

export const SyncTranscriptionRequestSchema = z.object({
  process_id: z.string(),
  include_fields: z.array(z.string()),
  page: z.number().optional(),
  timestamp_min_range: z.number().optional(),
});

export const DocumentGetResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(
    z.object({
      document_id: z.string(),
      content: z.array(
        z.object({
          position_id: z.number(),
          token_count: z.number(),
          splits: z.array(
            z.object({
              position_id: z.number(),
              sentences: z.string(),
              chunk_number: z.number(),
            }),
          ),
        }),
      ),
    }),
  ),
  metadata: z.object({
    total: z.number(),
    count: z.number(),
    per_page: z.number(),
    current_page: z.number(),
    total_pages: z.number(),
  }),
});

export const UpdateSentenceRequestSchema = z.object({
  process_id: z.string(),
  sentence: z.string(),
  timestamp_start: z.string(),
});
export const UpdateSentenceResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  message: z.string(),
});
