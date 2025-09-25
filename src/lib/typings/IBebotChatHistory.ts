import {
  activityMetadataSchema,
  chatFeedbackSchema,
  chatHistoryRequestSchema,
  chatHistoryResponseSchema,
  chatHistorySchema,
  chatMinimapRequestSchema,
  chatMinimapShareRequestSchema,
  continueChatSchema,
  deleteChatRequestSchema,
  scrapedLinkSchema,
  selectAgentSchema,
  shareChatDataSchema,
  shareChatSchema,
  unifiedQueryRequestSchema,
  updateActivityMetadataRequestSchema,
  updateChatRequestSchema,
} from '@/schema/bebot';
import { ResponseMetaPaginationSchema } from '@/schema/common';
import { z } from 'zod';

export interface FileItem {
  file_id?: string;
  file_name: string;
  file_size: number;
  file_type: string;
  title?: string;
  publisher?: string;
  date_published?: string;
  image_link?: string;
  status?: string;
  score?: string;
}

// const sourcesSchema = z.array(
//   z
//     .object({
//       title: z.string(),
//       file_id: z.string(),
//       transcribed_id: z.string(),
//       page_numbers: z.array(z.number()),
//       links: z.array(z.string()),
//       feedback: z.string().nullable(),
//       is_agent_selected: z.boolean(),
//     })
//     .optional(),
// );

export interface MessageType {
  type: 'user' | 'assistant';
  id: string;
  message: string;
  file?: FileItem[];
  isContextCleared?: boolean | null;
  // file?: FileItem;
  suggestion?: string[];
  feedback: boolean | null;
  isAgentSelected?: boolean;
  agentName?: (string | string[])[];
  imageUrl?: string | null;
  imageErrorMsg?: string | null;
  scrapedLinks?: Array<z.infer<typeof scrapedLinkSchema>>;
  selectedFocus?: string;
  createdDate?: string;
  platform?: 'bebot' | 'salina' | 'kurii';
  isSummary?: boolean;
  sources?: any[];
  metadata?: {
    activities: Array<z.infer<typeof activityMetadataSchema>>;
  };
  query_id?: string;
  file_id?: string[];
  worknote_id?: string;
}

export type IUnifiedQuery = z.infer<typeof unifiedQueryRequestSchema>;

export type IChatHistoryRequestPayload = z.infer<
  typeof chatHistoryRequestSchema
>;
export type IChatHistoryResponsePayload = z.infer<
  typeof chatHistoryResponseSchema
>;

export type IChat = z.infer<typeof chatHistorySchema>;

export type IChatMinimapRequestPayload = z.infer<
  typeof chatMinimapRequestSchema
>;

export type IChatMinimapShareRequestPayload = z.infer<
  typeof chatMinimapShareRequestSchema
>;

export type IChatMinimapResponsePayload = {
  success: boolean;
  data: any;
};

export type IDeleteChatRequestPayload = z.infer<typeof deleteChatRequestSchema>;
export type IDeleteChatResponsePayload = {
  success: boolean;
};

export type IUpdateChatRequestPayload = z.infer<typeof updateChatRequestSchema>;

export type IUpdateActivityMetadataRequestPayload = z.infer<
  typeof updateActivityMetadataRequestSchema
>;

export type IUpdateResponsePayload = {
  success: boolean;
};

export type IChatFeedbackRequestPayload = z.infer<typeof chatFeedbackSchema>;
export type IChatFeedbackResponsePayload = {
  success: boolean;
};

export type ISelectAgentRequestPayload = z.infer<typeof selectAgentSchema>;
export type ISelectAgentResponsePayload = {
  success: boolean;
};

export type IShareChatRequestPayload = z.infer<typeof shareChatSchema>;

export type IShareChatResponsePayload = {
  success: boolean;
  server_response: string;
  data: z.infer<typeof shareChatDataSchema>;
};

export interface ISharedChatRequestPayload {
  share_id: string;
  page?: number;
  limit?: number;
}

export interface ISharedChatResponsePayload {
  success: boolean;
  server_response: string;
  data: IChat[];
  // file_id: string;
  // file_url: string;
  // sharer_id: string;
  metadata: z.infer<typeof ResponseMetaPaginationSchema>;
}

export type IContinueChatRequestPayload = z.infer<typeof continueChatSchema>;

export interface IContinueChatResponsePayload {
  success: boolean;
  server_response: string;
  data: {
    chat_room_id: string;
    file_id?: string;
  };
}

export interface ActivityItem {
  id: number;
  title: string;
  date?: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

export interface MinimapMessage {
  _id: string;
  content: string;
  role: 'user' | 'assistant';
  files?: FileItem[];
  total_content_count?: number;
}

export interface MinimapMessagePair {
  user: MinimapMessage;
  assistant: MinimapMessage;
  total_count: number;
}

export interface HoverContentProps {
  title: string;
  content: React.ReactNode;
  websiteName?: string;
  href?: string;
}
