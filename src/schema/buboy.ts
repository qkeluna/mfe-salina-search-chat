import { z } from 'zod';
import { ResponseMetaSchema, ResponseSchema } from './common';

export const getChatAgentMessagePayload = z.object({
  chat_thread_id: z.string(),
  sort: z.string().optional(),
  limit: z.number().optional(),
});

export const chatThreadIdAgent = z.object({
  _id: z.string(),
  agent_name: z.string(),
  agent_description: z.string().nullable(),
});

export const chatThreadIdSchema = z.object({
  _id: z.string(),
  agent: z.array(chatThreadIdAgent),
  user_id: z.string(),
  date_created: z.string().nullable(),
  date_updated: z.string().nullable(),
});

export const getChatAgentMessageSchema = z.object({
  _id: z.string(),
  chat_thread_id: z.array(chatThreadIdSchema),
  is_context_cleared: z.boolean(),
  role: z.string(),
  feedback: z.any(),
  content: z.string(),
  suggested_replies: z.array(z.any()),
  files: z.array(z.any()),
  scraped_links: z.array(z.any()),
  date_created: z.string().nullable(),
  date_updated: z.string().nullable(),
});

export const getChatAgentMessageResponse = ResponseSchema.omit({
  data: true,
}).extend({
  data: z.array(getChatAgentMessageSchema),
  meta: ResponseMetaSchema,
});

export const creditsSchema = z.object({
  total: z.number(),
  remaining: z.number(),
});

export const getBuboySubscriptionPayload = z.object({
  user_id: z.string(),
});

export const getBuboySubscriptionSchema = z.object({
  _id: z.string(),
  app_id: z.string(),
  user_id: z.string(),
  active_billing_id: z.string().nullable(),
  subscription_package_id: z.string(),
  type: z.string(),
  credits: creditsSchema,
  subscription_start: z.string(),
  subscription_end: z.string().nullable(),
  subscription_status: z.string(),
  created_by: z.string(),
  updated_by: z.string(),
  date_created: z.string().nullable(),
  date_updated: z.string().nullable(),
});

export const getBuboySubscriptionResponse = ResponseSchema.omit({
  data: true,
}).extend({
  current_remaining_tokens: z.number(),
  total_tokens: z.number(),
  data: z.array(getBuboySubscriptionSchema),
  meta: ResponseMetaSchema,
});

export const referenceFileResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(
    z.object({
      file_name: z.string(),
      agent_id: z.string().nullable(),
      file_type: z.string(),
      using_style: z.boolean(),
      using_knowledge: z.boolean(),
      prompt: z.string().nullable(),
      metadata: z.null(),
      percentage: z.number(),
      status: z.string(),
      status_message: z.string(),
      user_id: z.string(),
      date_created: z.string(),
      date_updated: z.string().nullable(),
      _id: z.string(),
      progress_bar: z.number(),
    }),
  ),
});

export const agentFileResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(
    z.object({
      _id: z.string(),
      file_name: z.string(),
      agent_id: z.string().nullable(),
      transcription_id: z.string().nullable(),
      file_type: z.string(),
      file_size: z.number(),
      using_style: z.boolean(),
      using_knowledge: z.boolean(),
      prompt: z.string().nullable(),
      progress_bar: z.number(),
      status: z.string(),
      user_id: z.string(),
      date_created: z.string(),
      date_updated: z.string(),
      status_message: z.string(),
      character_count: z.number(),
      token_count: z.number(),
      page_number: z.number(),
      tags: z.array(z.string()),
      performanceMetadataSchema: z.object({
        performance_metadata: z.object({
          text_kmeans: z.object({
            chapterization: z.object({
              total_completion_time: z.number(),
            }),
          }),
        }),
      }),
    }),
  ),
});

export const getFileUploadUrlRequestSchema = z.object({
  file_size: z.number(),
  file_type: z.string(),
  chunk_size: z.number(),
});

export const getFileUploadUrlResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  upload_id: z.string(),
  file_path: z.string(),
  presigned_url: z.array(z.string()),
  is_multipart: z.boolean(),
});

export const completeUploadRequestSchema = z.object({
  upload_id: z.string(),
  file_path: z.string(),
  parts: z.array(
    z.object({
      PartNumber: z.number(),
      ETag: z.string(),
    }),
  ),
});

export const abortUploadRequestPayload = z.object({
  upload_id: z.string(),
  file_path: z.string(),
});

export const partSchema = z.object({
  PartNumber: z.number(),
  ETag: z.string(),
});
