import { z } from 'zod';
import { ResponseMetaPaginationSchema } from './common';

export const uploadSchema = z.object({
  file_id: z.string(),
  file_url: z.string(),
  is_context_in_vector_db: z.boolean(),
  file_name: z.string(),
});

export const uploadResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.object({
    chat_room_id: z.string(),
    files: z.array(uploadSchema),
  }),
});

export const uploadProgressResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.object({
    progress: z.number(),
    status: z.string(),
    message: z.string(),
  }),
});
// Activity Metadata

export const functionsUsedSchema = z.object({
  function_call: z.string(),
  inference: z.string(),
  model_used: z.string(),
});

export const questionsAskedSchema = z.object({
  main_question: z.string(),
  sub_questions: z.array(z.string()),
  related_terms: z.object({
    json: z.array(z.string()),
    discussion: z.array(z.string()),
  }),
});

export const messagesDefaultSchema = z.object({
  recipient_email: z.string(),
  subject: z.string(),
  message_body: z.string(),
  timezone: z.string(),
});

export const messagesScheduledSchema = z.object({
  scheduled_messagee: z.string(),
  scheduled_timestamp: z.string(),
  timezone: z.string(),
});

export const eventsDefaultSchema = z.object({
  event_summary: z.string(),
  location: z.string(),
  message_body: z.string(),
  timezone: z.string(),
});

export const contentDefaultSchema = z.object({
  content_type: z.string(),
});

export const activityMetadataSchema = z.object({
  activity: z.string(),
  status: z.string(),
  duration: z.string(),
  steps: z.array(
    z.object({
      activity: z.string(),
      status: z.string(),
      sources: z.array(
        z.object({
          url: z.string(),
          website_name: z.string(),
        }),
      ),
      queries: z.array(z.array(z.string())),
      related_terms: z.record(z.string(), z.array(z.string())),
      data: z.union([
        functionsUsedSchema,
        questionsAskedSchema,
        messagesDefaultSchema,
        messagesScheduledSchema,
        eventsDefaultSchema,
        contentDefaultSchema,
      ]),
    }),
  ),
});

export const chatroomModelSchema = z.object({
  context_window_token: z.number(),
  description: z.string(),
  is_active: z.boolean(),
  max_token: z.number(),
  model: z.string(),
  name: z.string(),
  _id: z.string(),
  provider_image_url: z.string().nullable(),
  provider: z.string().nullable(),
  svg_text: z.string().nullable(),
});

export const chatroomSchema = z.object({
  date_created: z.string(),
  date_updated: z.string(),
  file_id: z
    .array(
      z.object({
        file_id: z.string(),
        is_used: z.boolean(),
      }),
    )
    .or(z.string())
    .optional(),
  is_suggested_reply_on: z.boolean(),
  is_summarized: z.boolean().optional(),
  is_ai_search: z.boolean().optional(),
  model_id: z.any().optional(),
  platform: z.string().optional(),
  title: z.string().optional(),
  user_id: z.string().optional(),
  _id: z.string(),
  description: z.string().optional(),
  has_main_context: z.boolean().optional(),
  image: z.string().nullable().optional(),
  transcription_id: z.string().optional(),
  file: z.any().optional(),
  files: z.array(z.any().nullable()).optional(),
  type: z.string().optional(),
  // files: z.any(),
  length: z.number().optional(),
  chatroom_used_model: chatroomModelSchema.optional(),
  project_id: z.string().optional(),
});

export const chatroomRequestSchema = z.object({
  file_id: z.string().optional(),
  transcription_id: z.string().optional(),
  sort: z.string().optional(),
  limit: z.number().optional(),
  title: z.string().optional(),
  folder_id: z.string().optional(),
  chat_room_id: z.string().optional(),
  page: z.number().optional(),
  used_in: z.enum(['make_with_ai']).optional(),
  view_in_chat_room: z.boolean().optional(),
});

export const chatroomResponseSchema = z.object({
  data: z.array(chatroomSchema),
  metadata: ResponseMetaPaginationSchema,
});

export const scrapedLinkSchema = z.object({
  content: z.string(),
  links: z.string(),
  source: z.string(),
  title: z.string(),
  website_name: z.string(),
});

export const chatHistorySchema = z.object({
  _id: z.string(),
  chat_room_id: z.string(),
  user_id: z.string(),
  role: z.enum(['assistant', 'user']),
  content: z.string(),
  sources: z.array(z.object({ page_number: z.number(), source: z.string() })),
  suggested_replies: z.array(z.string()),
  date_created: z.string(),
  date_updated: z.string(),
  is_context_cleared: z.boolean().nullable(),
  feedback: z.boolean().nullable(),
  agent_name: z.array(z.string().or(z.array(z.string()))),
  is_agent_selected: z.boolean(),
  image_url: z.string().nullable(),
  error_message: z.string().nullable(),
  scraped_links: z.array(scrapedLinkSchema),
  selected_focus: z.string(),
  file_id: z.array(z.string()).optional(),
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
        transcription_id: z.string().optional(),
        video_source: z.string().optional(),
      }),
    )
    .optional(),
  agent: z.any(),
  platform: z.enum(['bebot', 'salina', 'kurii']),
  is_summary: z.boolean(),
  video_source: z.string(),
  file_type: z.string(),
  metadata: z.object({
    activities: z.array(activityMetadataSchema),
  }),
  query_id: z.string().optional(),
  worknote_id: z.string().optional(),
});

export const chatHistoryRequestSchema = z.object({
  chat_room_id: z.string(),
  agent_id: z.string().optional(),
  make_with_ai_agent_id: z.string().optional(),
  agent_name: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sort: z.string().optional(),
});

export const chatHistoryResponseSchema = z.object({
  data: z.array(chatHistorySchema),
  file_id: z.object({
    $oid: z.string(),
  }),
  metadata: ResponseMetaPaginationSchema,
});

export const createChatroomRequestSchema = z.object({
  file_id: z.string().optional(),
  note_id: z.string().optional(),
  transcription_id: z.string().optional(),
  file_name: z.string().optional(),
  is_ai_search: z.boolean().optional(),
  platform: z.string().optional(),
  used_in: z.enum(['make_with_ai']).optional(),
  project_id: z.string().optional(),
});

export const updateChatroomRequestSchema = z.object({
  chat_room_id: z.string(),
  title: z.string().optional(),
  model_id: z.string().optional(),
  suggested_reply: z.boolean().optional(),
  is_summarized: z.boolean().optional(),
  file_id: z.array(z.string()).optional(),
  is_used: z.boolean().optional(),
  method: z.string().optional(),
});

export const updateChatroomResponseSchema = z.object({
  message: z.string(),
  chat_room_id: z.string(),
});

export const suggestReplyRequestSchema = z.object({
  chat_id: z.string(),
  content: z.string(),
  user_id: z.string(),
  file_id: z.string(),
  remaining_tokens: z.number().optional(),
  timezone: z.string().optional(),
  has_link: z.boolean().optional(),
  access_token: z.string().optional(),
});

export const suggestReplyResponseSchema = z.object({
  data: z.array(z.object({ questions: z.array(z.string()) })),
  message: z.string(),
});

export const chatMinimapRequestSchema = z.object({ chat_room_Id: z.string() });

export const chatMinimapShareRequestSchema = z.object({ share_id: z.string() });

export const deleteChatRequestSchema = z.object({ chat_id: z.string() });

export const updateChatRequestSchema = z.object({
  chat_id: z.string(),
  content: z.string(),
});

export const updateActivityMetadataRequestSchema = z.object({
  chat_id: z.string(),
  content: z.string().optional(),
  metadata: z.object({ activities: z.array(activityMetadataSchema) }),
});

export const chatFeedbackSchema = z.object({
  chat_id: z.string(),
  feedback: z.boolean().nullable(),
});

export const shareSchema = z.object({
  messages: z.array(z.string()).optional(),
  file_id: z.string(),
  chat_room_id: z.string().optional(),
});

export const unifiedQueryRequestSchema = z.object({
  file_id: z.string().optional(),
  user_id: z.string(),
  chat_room_id: z.string(),
  message: z.string(),
  mode: z
    .enum(['search', 'short_summarize', 'summarize', 'outline', 'premise'])
    .optional(),
  remaining_tokens: z.number(),
  api_key: z.string().optional(),
  model: z.string(),
  agent_name: z.string().optional(),
  transcribed_id: z.string().optional(),
  platform: z.enum(['bebot']),
  use_image_generator: z.boolean(),
  is_ai_search: z.boolean().optional(),
  is_on_demand: z.boolean().optional(),
  selected_focus: z.string(),
});

export const selectAgentSchema = z.object({
  chat_id: z.string().optional(),
  agent_name: z.string().or(z.array(z.never())),
  chat_room_id: z.string(),
  file_id: z.array(z.string()).optional(),
});

export const shareChatDataSchema = z.object({
  _id: z.string(),
  share_id: z.string(),
  messages: z.array(z.string()),
  file_id: z.array(
    z.object({
      file_id: z.string(),
      type: z.string(),
      is_used: z.boolean(),
    }),
  ),
  transcription_id: z.string().nullable(),
  platform: z.string(),
  file_type: z.string().nullable(),
  date_created: z.string(),
  date_updated: z.string(),
});

export const shareChatSchema = z.object({
  messages: z.array(z.string()).optional(),
  file_id: z.string().nullable().optional(),
  chat_room_id: z.string().optional(),
});

export const fileSchema = z.object({
  _id: z.string(),
  file_name: z.string(),
  file_type: z.string().nullable(),
  file_size: z.any().optional(),
  worknote_id: z.string().nullable().optional(),
  transcription_id: z.string().nullable().optional(),
  path: z.string().optional(),
  page_number: z.number().optional(),
  status: z.string().optional(),
  uploaded_by: z.string().optional(),
  shared_with: z.array(z.string()).optional(),
  performance_metadata: z
    .object({
      text_extraction: z.object({
        total_num_of_pages: z.number(),
        num_of_extracted_pages: z.number(),
        total_duration: z.number(),
      }),
      text_embedding: z.object({
        num_of_embedded_chunks: z.number(),
        total_num_of_document_chunks: z.number(),
        total_duration: z.number(),
      }),
      text_storing: z.object({
        num_of_inserted_embedded_chunks: z.number(),
        total_duration: z.number(),
      }),
      total_progress_time: z.number(),
    })
    .optional(),
  progress_bar: z.number().optional(),
  is_default: z.boolean().optional(),
  foldered_by_user: z
    .array(z.object({ user_id: z.string(), folder_id: z.string() }))
    .optional(),
  platform: z.string().optional(),
  date_created: z.string().optional(),
  date_updated: z.string().optional(),
  date_updated_in_milvus: z.string().optional(),
  chat_rooms: z.array(chatroomSchema),
  transcription_data: z
    .object({
      _id: z.string(),
      video_source: z.string(),
      file_type: z.string(),
    })
    .optional(),

  description: z.array(z.object({ content: z.string() })).optional(),

  url: z.string().optional(),

  thumbnail_sources: z
    .object({ small: z.string(), medium: z.string(), large: z.string() })
    .optional(),

  thumbnail_urls: z
    .object({ small: z.string(), medium: z.string(), large: z.string() })
    .optional(),

  token_count: z.number(),
  user_total_chat_count: z.number(),
});

export const getfileResponseSchema = z.object({
  success: z.string(),
  server_response: z.string(),
  data: z.array(fileSchema),
  metadata: z.object({ pagination: ResponseMetaPaginationSchema }),
});

export const continueChatSchema = z.object({
  share_id: z.string(),
  chat_room_id: z.string().optional(),
});

export const addNotesToChatSchema = z.object({
  chat_room_id: z.string(),
  file_ids: z.array(z.string()).optional(),
  note_ids: z.array(z.string()),
});

export const translateDocsRequestSchema = z.object({
  _id: z.string(),
  language_translation_iso_code: z.string(),
});

export const translateDocsProgressRequestSchema = z.object({
  process_id: z.string(),
  language: z.string(),
});

export const translateDocsResponseSchema = z.object({
  status: z.union([z.string(), z.boolean()]),
  message: z.string().optional(),
  data: z
    .object({
      total_original_number_of_lines: z.number().optional(),
      total_translated_lines: z.number().optional(),
      progress_percentage: z.number().optional(),
      translated_document: z
        .object({
          _id: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
  translated_document_id: z.string().optional(),
});

export const translateDocsMDRequestSchema = z.object({
  file_id: z.string(),
  language_code: z.string(),
  created_by: z.string(),
});

export const TranslatedMarkdownTextSplitSchema = z.object({
  position_id: z.number(),
  sentence: z.string(),
});

export const TranslatedMarkdownTextSchema = z.object({
  position_id_obj: z.number(),
  splits: z.array(TranslatedMarkdownTextSplitSchema),
  token_count: z.number(),
});

export const UpdatedTranslatedMarkdownTextSchema = z.object({
  position_id: z.number(),
  sentences: z.string(),
});

export const translateProgressResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.object({
    _id: z.string().nullable(),
    language_code: z.string(),
    progress_percent_whole: z.number(),
  }),
});

export const editTranslateProgressResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(z.number(), z.string()),
});

export const paginatedTranslateDocsRequestSchema = z.object({
  file_id: z.string(),
  target_translation_iso_code: z.string(),
  page: z.number(),
  limit: z.number(),
});

export const paginatedTranslateDocsResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(
    z.object({
      _id: z.string(),
      document_id: z.string(),
      content: z.array(TranslatedMarkdownTextSchema),
      splits: z.object({
        info: z.object({
          pages: z.number(),
          current_page: z.number(),
          paragraphs_per_page: z.number(),
        }),
        status: z.string(),
        message: z.string().optional(),
      }),
    }),
  ),
  metadata: ResponseMetaPaginationSchema,
});

const downloadDocsRequestSchema = z.object({
  document_id: z.string(),
});

// Reusable response schema
const downloadDocsResponseSchema = z.object({
  content_type: z.string(),
  content_disposition: z.string(),
});

// Export schemas for specific formats
export const downloadDocsAsPDFRequestSchema = downloadDocsRequestSchema;
export const downloadDocsAsDocxRequestSchema = downloadDocsRequestSchema;
export const downloadDocsAsTxtRequestSchema = downloadDocsRequestSchema;

export const downloadDocsAsPDFResponseSchema = downloadDocsResponseSchema;
export const downloadDocsAsDocxResponseSchema = downloadDocsResponseSchema;
export const downloadDocsAsTxtResponseSchema = downloadDocsResponseSchema;

export const updateTranslatedDocsRequestSchema = z.object({
  language_translation_iso_code: z.string(),
  object_id: z.number(),
  edited_sentence: z.array(UpdatedTranslatedMarkdownTextSchema),
});

// Notes
export const noteSchema = z.object({
  _id: z.string(),
  title: z.string(),
  content: z.string(),
  images: z.array(z.string()),
  tags: z.array(z.string()),
  article_publish_date: z.string(),
  article_url: z.string(),
  website: z.object({ favicon: z.string().optional() }),
  created_by: z.string(),
  date_created: z.string(),
  source_property: z.string(),
});
