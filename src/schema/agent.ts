/* eslint-disable no-lonely-if */
import { z } from 'zod';
import {
  MetaSchemaResponse,
  ResponseMetaPaginationSchemav1,
  ResponseMetaSchema,
} from './common';

export const personaSchema = z.object({
  date_created: z.string().nullable(),
  date_updated: z.string().nullable(),
  is_default: z.boolean(),
  persona_name: z.string(),
  prompt: z.string(),
  user_id: z.string(),
  _id: z.string(),
});

export const categorySchema = z.object({
  _id: z.string(),
  category_name: z.string(),
  created_by: z.string(),
  updated_by: z.string().nullable(),
  date_created: z.string(),
  date_updated: z.string().nullable(),
});

const optionSchema = z.object({
  value_name: z.string(),
  is_used: z.boolean(),
});

const makewithaiSchema = z.object({
  video: z.boolean(),
  documents: z.boolean(),
});

export const TopicsData = z
  .object({
    display_name: z.string(),
    tools: z.string().nullable().optional(),
    mode: z.string().optional(),
    value: z.union([z.string(), z.array(optionSchema)]),
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'multipleChoice') {
      // Check if value is an array of options when mode is 'multipleChoice'
      if (!z.array(optionSchema).safeParse(data.value).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Value must be an array of objects when mode is 'multipleChoice'.",
        });
      }
    } else {
      // Check if value is a string when mode is not 'multipleChoice'
      if (!z.string().safeParse(data.value).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Value must be a string when mode is not 'multipleChoice'.",
        });
      }
    }
  });

export const agentSchema = z.object({
  _id: z.string(),
  agent_name: z.string(),
  agent_description: z.string(),
  prompt: z.string(),
  model: z.string(),
  agent_category: z.array(
    z.object({
      category_name: z.string(),
      _id: z.object({ $oid: z.string() }),
    }),
  ),
  is_suggest_replies: z.boolean(),
  date_created: z.string(),
  date_upload: z.string(),
  chat_thread_id: z.string(),
  agent_shared_by: z.string(),
  default_agent: z.boolean(),
  folder_id: z.string().nullable(),
  avatar: z.string().nullable(),
  avatar_link: z.string().optional(),
  agent_tags: z.array(z.string()),
  is_public: z.boolean().nullable(),
  user_id: z.string(),
  agent_share_count: z.number(),
  agent_likes_count: z.number(),
  img_link: z.string(),
  created_by: z.string(),
  percentage: z.number(),
  status: z.enum(['agent_processing', 'Success']),
  agent_type: z.enum(['chat_bot', 'instruct_bot']),
  persona: personaSchema,
  welcome_message: z.string(),
  is_clonable: z.boolean(),
  share_id: z.string(),
  prompt_variables: z.array(TopicsData).optional(),
  reference_files: z.array(
    z.object({
      _id: z.string(),
      file_name: z.string(),
      agent_id: z.string().nullable(),
      file_type: z.string().nullable(),
      file_size: z.number(),
      using_style: z.boolean(),
      using_knowledge: z.boolean(),
      prompt: z.string().nullable(),
      metadata: z.null(),
      percentage: z.number(),
      status: z.string(),
      user_id: z.string(),
      date_created: z.string(),
      date_updated: z.string().nullable(),
    }),
  ),
  reference_links: z.array(z.string()).optional(),
  make_with_ai: makewithaiSchema,
  role: z.string().nullable(),
  shared_with: z.array(z.string()).optional(),
  agent_total_likes: z.number(),
  agent_daily_likes: z.number(),
  agent_total_mission: z.number(),
  agent_daily_mission: z.number(),
  agent_total_share: z.number(),
  agent_total_view: z.number(),
  agent_total_clone_count: z.number(),
  commercial_url: z.string(),
});

export const agentHomepageRequestSchema = z.object({
  page: z.number().optional(),
  limit: z.number().optional(),
  agent_sort: z.string().optional(),
  sort: z.string().optional(),
  agent_tags: z.array(z.string()).or(z.string()).optional(),
  agent_name: z.string().optional(),
  user_id: z.string().optional(),
  is_public: z.boolean().optional().or(z.string()).optional(),
  agent_type: z.enum(['chat_bot', 'instruct_bot']).optional(),
  _id: z.string().optional(),
  folder_id: z.string().optional(),
  my_agents: z.boolean().optional(),
});

export const agentHomepageResponseSchema = z.object({
  data: z.array(agentSchema),
  meta: ResponseMetaPaginationSchemav1,
});

export const agentTags = z.object({
  _id: z.object({ agent_tags: z.string() }),
  count: z.number(),
});

export const agentTagsRequestSchema = z.object({
  tag_name: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const agentTagsResponseSchema = z.object({
  data: z.array(agentTags),
  meta: ResponseMetaSchema,
});

export const agentTagRequestSchema = z.object({
  agent_tags: z.array(z.string()),
});

export const agentTagResponseSchema = z.object({
  success: z.boolean(),
  tag_counts: z.record(z.string()),
});

export const agentsFilter = z.object({
  agent_sort: z.enum(['rising', 'hot_agents', 'top_all_time']).optional(),
  agent_tags: z.string().optional(),
  tag_name: z.string().optional(),
  agent_type: z.enum(['chat_bot', 'instruct_bot', 'all']).optional(),
});

export const agentsSort = z.string().optional();

export const createAgentSchema = z.object({
  agent_name: z.string().optional(),
  agent_description: z.string().optional(),
  prompt: z.string(),
  model: z.string(),
  default_agent: z.boolean().optional(),
  prompt_variables: z.array(TopicsData).optional(),
  role: z.string().optional(),
  welcome_message: z.string().optional(),
  is_clonable: z.boolean(),
  persona_id: z.string().optional(),
  category_id: z.string().optional(),
  is_public: z.boolean(),
  auto_generate: z.boolean(),
  avatar_link: z.string().optional().nullable(),
  avatar_img: z.string().optional(),
  agent_type: z.enum(['chat_bot', 'instruct_bot']).optional(),
  _id: z.string().optional(),
  reference_files: z.array(z.string()).optional().nullable(),
  reference_links: z.array(z.string()).optional(),
  make_with_ai: z
    .object({
      video: z.boolean().optional(),
      documents: z.boolean().optional(),
    })
    .optional(),
});

export const createAgentResponseSchema = z.object({
  _id: z.string(),
  agent_name: z.string(),
  agent_description: z.string(),
  prompt: z.string(),
  model: z.string(),
  is_suggest_replies: z.boolean(),
  date_created: z.string(),
  date_upload: z.string(),
});

export const createPersonaSchema = z.object({
  prompt: z.string(),
  persona_name: z.string(),
});

export const updatePersonaSchema = z.object({
  persona_id: z.string(),
  prompt: z.string().optional(),
  persona_name: z.string().optional(),
});

export const getAllPersonaRequestSchema = z.object({
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const getAllPersonaResponseSchema = z.object({
  data: z.array(personaSchema),
  meta: ResponseMetaSchema,
});

export const getAllCategoryRequestSchema = z.object({
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const getAllCategoryResponseSchema = z.object({
  data: z.array(categorySchema),
  meta: ResponseMetaSchema,
});

export const createCategorySchema = z.object({
  category_name: z.string(),
});

export const updateCategorySchema = z.object({
  category_id: z.string(),
  category_name: z.string().optional(),
});

export const getFolderRequestSchema = z.object({
  limit: z.number().optional(),
  page: z.number().optional(),
  user_id: z.string().optional(),
  agents_id: z.array(z.string()).optional(),
  _id: z.string().optional(), // - Folder Id
  id_array: z.array(z.string()).optional(),
  agent_name: z.string().optional(),
  sort: z.string().optional(),
});

export interface IFolder {}

export const folderAgentSchema = z.object({
  _id: z.string(),
  agent_name: z.string(),
  agent_description: z.string(),
  prompt: z.string(),
  model: z.string(),
  default_agent: z.boolean(),
  chat_thread_id: z.string(),
  is_suggest_replies: z.boolean(),
  date_created: z.string(),
  date_updated: z.string(),
  date_upload: z.string(),
  agent_shared_by: z.string(),
  folder_id: z.string(),
  avatar: z.string().nullable(),
  agent_tags: z.array(z.string()),
  is_public: z.boolean().nullable(),
  user_id: z.string(),
  agent_share_count: z.number(),
  agent_likes_count: z.number(),
  img_link: z.string(),
  agent_type: z.enum(['chat_bot', 'instruct_bot']),
});

export const folderSchema = z.object({
  _id: z.string(),
  folder_name: z.string(),
  user_id: z.string(),
  agents_id: z.array(folderAgentSchema),
  date_created: z.string(),
  date_updated: z.string(),
  agent_description: z.string(),
  agent_name: z.string(),
  prompt: z.string(),
  default_agent: z.boolean(),
  model: z.string(),
  avatar: z.string().nullable(),
  agent_tags: z.array(z.string()),
  is_public: z.boolean().nullable(),
  img_link: z.string(),
});

export const getFolderResponseSchema = z.object({
  data: z.array(folderSchema),
  meta: ResponseMetaSchema,
});

export const agentIconSchema = z.object({
  _id: z.string(),
  img_link: z.string(),
  s3_link: z.string(),
});

export const messageAgentSchema = z.object({
  _id: z.string(),
  agent_name: z.string(),
});

export const messageChatThreadSchema = z.object({
  _id: z.string(),
  agent: z.array(messageAgentSchema),
  user_id: z.string(),
  date_created: z.string(),
  date_updated: z.string().nullable(),
});

export const messageSchema = z.object({
  _id: z.string(),
  chat_thread_id: z.array(messageChatThreadSchema),
  role: z.enum(['user', 'assistant']),
  content: z.string().nullable(),
  suggested_replies: z.array(z.string()),
  date_created: z.string(),
  date_updated: z.string().nullable(),
  is_context_cleared: z.boolean(),
  feedback: z.boolean().nullable(),
  files: z.object({
    file_name: z.string(),
    file_size: z.string(),
  }),
  scraped_links: z.array(z.any()).optional(),
  agent_name: z.array(z.string().or(z.array(z.string()).optional())).optional(),
  agent: agentSchema.optional(),
  is_pinned: z.boolean(),
});

export const messageRequestPayloadSchema = z.object({
  chat_thread_id: z.string(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sort: z.string().optional(),
});

export const messageUpdatePayloadSchema = z.object({
  _id: z.string(),
  feedback: z.boolean().nullable(),
  content: z.string().optional(),
  is_pinned: z.boolean(),
  is_context_cleared: z.boolean().optional(),
});

export const messageDeletePayloadSchema = z.object({
  _id: z.string(),
});

export const messageResponsePayloadSchema = z.object({
  data: z.array(messageSchema),
  meta: ResponseMetaSchema,
});

export const suggestedRepliesRequestPayloadSchema = z.object({
  message_id: z.string(),
  content: z.string(),
  access_token: z.string().optional(),
  agent_id: z.string(),
  api_key: z.string().optional(),
  remaining_tokens: z.number().optional(),
});

export const suggestedRepliesResponsePayloadSchema = z.object({
  data: z.array(z.object({ questions: z.array(z.string()) })),
});

export const shareAgentSchema = z.object({
  agent_type: z.string().optional(),
  agent_id: z.string().optional(),
  share_id: z.string().optional(),
  page: z.number().optional(),
  method: z.string().optional(),
});

export const shareAgentDataSchema = z.object({
  agent: z.array(agentSchema),
  folder: z.array(z.any()).optional(),
  share_id: z.string(),
  user: z.object({
    first_name: z.string(),
    last_name: z.string(),
  }),
  user_id: z.string(),
  _id: z.string(),
  agent_total_mission: z.number(),
  agent_total_share: z.number(),
  agent_total_view: z.number(),
  agent_total_likes: z.number(),
});

export const shareAgentResponseSchema = z.object({
  server_response: z.string(),
  success: z.boolean(),
  data: z.array(shareAgentDataSchema),
  meta: ResponseMetaSchema,
});

export const addAgentSchema = z.object({
  agent_id: z.array(z.string()),
  method: z.string().optional(),
});

export const agentStatsSchema = z.object({
  agent_id: z.string(),
});

export const agentLikesSchema = z.object({
  agent_id: z.string(),
  user_id: z.string(),
  is_like: z.boolean(),
});

export const getAgentLikesSchema = z.object({
  limit: z.number(),
  user_id: z.string(),
  agent_id: z.string(),
});

export const getAgentLikesDataSchema = z.object({
  _id: z.string(),
  agent_id: z.string(),
  user_id: z.string(),
  is_like: z.boolean(),
  date_created: z.string(),
  date_updated: z.string().nullable(),
});

export const getAgentLikesResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(getAgentLikesDataSchema),
  meta: ResponseMetaSchema,
});

export const getAgentsListSchema = z.object({
  agent_id: z.string(),
  user_id: z.string(),
});

export const getGuestMessagesSchema = z.object({
  chat_thread_id: z.string(),
  sort: z.string().optional(),
  limit: z.number().optional(),
  page: z.number().optional(),
});

export const getGuestAgentSchema = z.object({
  _id: z.string(),
  agent_name: z.string(),
  agent_description: z.string(),
});

export const getGuestMessagesData = z.object({
  _id: z.string(),
  chat_thread_id: z.array(
    z.object({
      _id: z.string(),
      agent: z.array(getGuestAgentSchema),
      user_id: z.string(),
      date_created: z.string(),
      date_updated: z.string().nullable(),
    }),
  ),
  is_context_cleared: z.boolean(),
  role: z.enum(['user', 'assistant']),
  feedback: z.boolean().nullable(),
  content: z.string().nullable(),
  suggested_replies: z.array(z.string()).optional(),
  files: z.array(z.string()).optional(),
  is_pinned: z.boolean(),
  scraped_links: z.array(z.any()).optional(),
  date_created: z.string(),
  date_updated: z.string().nullable(),
  agent: agentSchema.optional(),
});

export const getGuestMessagesResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(getGuestMessagesData),
  meta: ResponseMetaSchema,
});

export const shareAgentMessageSchema = z.object({
  share_id: z.string(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const shareAgentMessagesResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  data: z.array(getGuestMessagesData),
  meta: ResponseMetaSchema,
});

export const getMakeWithAiAgentsRequestSchema = z.object({
  make_with_ai_type: z.string(),
  sort: z.string().optional(),
  limit: z.number().optional(),
  page: z.number().optional(),
  category_name: z.string().optional(),
  search: z.string().nullable().optional(),
});

export const makeWithAiAgentsSchema = z.object({
  total: z.number(),
  category_name: z.string(),
  agents: z.array(agentSchema),
  count: z.number(),
});

export const getMakeWithAiAgentsResponseSchema = z.object({
  data: z.array(makeWithAiAgentsSchema),
  meta: ResponseMetaSchema,
});

export const fileDetailsSchema = z.object({
  file_name: z.string(),
  file_type: z.string(),
  file_size: z.number(),
  status: z.string(),
  progress_bar: z.number(),
  date_updated_in_milvus: z.object({
    $date: z.object({
      $numberLong: z.string(),
    }),
  }),
  _id: z.string(),
  is_used: z.boolean(),
  date_created: z.string(),
  date_updated: z.string(),
});

export const getChatThreadFilesDataSchema = z.object({
  _id: z.string(),
  agent_id: z.string(),
  user_id: z.string(),
  file_details: z.array(fileDetailsSchema),
});

export const getChatThreadFilesRequestPayloadSchema = z.object({
  chat_thread_id: z.string(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sort: z.string().optional(),
});

export const getChatThreadFilesResponseSchema = z.object({
  data: z.array(getChatThreadFilesDataSchema),
  meta: MetaSchemaResponse,
});

export const updateChatThreadFileRequestPayloadSchema = z.object({
  file_id: z.array(z.string()).optional(),
  chat_thread_id: z.string(),
  is_used: z.boolean().optional(),
});
