import {
  fileDetailsSchema,
  getChatThreadFilesRequestPayloadSchema,
  getChatThreadFilesResponseSchema,
  getGuestMessagesData,
  getGuestMessagesResponseSchema,
  getGuestMessagesSchema,
  messageDeletePayloadSchema,
  messageRequestPayloadSchema,
  messageResponsePayloadSchema,
  messageSchema,
  messageUpdatePayloadSchema,
  suggestedRepliesRequestPayloadSchema,
  suggestedRepliesResponsePayloadSchema,
  updateChatThreadFileRequestPayloadSchema,
} from '@/schema/agent';
import { scrapedLinkSchema } from '@/schema/bebot';

import { z } from 'zod';
import { IAgent } from './IAgentHomepage';
import { IChat } from './IBebotChatHistory';

export interface IChatThreadCreateRequestPayload {
  agent_id: string;
}

export interface IChatThreadCreateResponsePayload {
  _id: string;
  success: boolean;
  server_response: string;
}

export interface IGuestChatThreadCreateRequestPayload {
  agent_id: string;
}

export interface IGuestChatThreadCreateResponsePayload {
  _id: string;
  success: boolean;
  server_response: string;
}

export interface IShareAgentMessagesRequestPayload {
  agent_id: string;
  messages_id?: string[] | undefined;
}

export interface IShareAgentMessagesResponsePayload {
  agent_share_id: string;
  _id: string;
  success: boolean;
  server_response: string;
}

export interface IShareNewChatRequestPayload {
  encrypt_url_hash: string;
}

export interface IShareNewChatResponsePayload {
  shared_chat_thread: string;
  success: boolean;
  server_response: string;
}

export type IGetGuestMessagesRequestPayload = z.infer<
  typeof getGuestMessagesSchema
>;

export type IGetGuestMessagesResponsePayload = z.infer<
  typeof getGuestMessagesResponseSchema
>;

export type IGuestMessage = z.infer<typeof getGuestMessagesData>;

export interface ChatPayloads {
  // global
  message: string;
  chatRoomId?: string | null;
  model: string;
  platform: string;
  mode: string;
  is_ai_search: boolean;
  remaining_tokens: number;
  user_id: string;

  selected_focus: string | undefined;

  // buboy payloads
  chatThreadId?: string | null;
  agentId?: string | null;
}

export interface Chat {
  chatScrapedLinks: Array<z.infer<typeof scrapedLinkSchema>>;
  conversation: IChat[] | undefined;

  latestChat: IChat | undefined;
  activeBot: IAgent | undefined;

  fileStatus?: 'Processing' | 'Done' | 'Error';
  chatJoinedTextResponse: string;
  chatMessage?: string;

  replyCount: number;
  fileProgress?: number;

  progressLoading: boolean;
  botIsTyping: boolean;
  isFetching?: boolean;
  doneTyping: boolean;
  requestIsFeedback: boolean;
  isShare: boolean;
  isScrollRefetch: boolean;

  refetch?: () => void;

  chatWithAgentsNavActive: string;
  buboyChatJoinedTextResponse: string;
  buboyBotIsTyping: boolean;
  instructChatActive: boolean;
  instruchPanelActive: 'result' | 'history';

  refetchBuboy?: () => void;
}

export type IMessages = z.infer<typeof messageSchema>;
export type IMessageRequestPayload = z.infer<
  typeof messageRequestPayloadSchema
>;

export type IMessageUpdatePayload = z.infer<typeof messageUpdatePayloadSchema>;
export type IMessageDeletePayload = z.infer<typeof messageDeletePayloadSchema>;

export type IMessageResponsePayload = z.infer<
  typeof messageResponsePayloadSchema
>;

export type IFollowUpRequestPayload = z.infer<
  typeof suggestedRepliesRequestPayloadSchema
>;
export type IFollowUpResponsePayload = z.infer<
  typeof suggestedRepliesResponsePayloadSchema
>;

export type IFileDetails = z.infer<typeof fileDetailsSchema>;

export type IGetChatThreadFilesRequestPayload = z.infer<
  typeof getChatThreadFilesRequestPayloadSchema
>;

export type IGetChatThreadFilesResponsePayload = z.infer<
  typeof getChatThreadFilesResponseSchema
>;

export type IUpdateChatThreadFileRequestPayload = z.infer<
  typeof updateChatThreadFileRequestPayloadSchema
>;

export interface IUpdateChatThreadFileResponsePayload {
  success: boolean;
  server_response: string;
}
