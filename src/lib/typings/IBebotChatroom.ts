import {
  addNotesToChatSchema,
  chatroomRequestSchema,
  chatroomResponseSchema,
  createChatroomRequestSchema,
  updateChatroomRequestSchema,
  updateChatroomResponseSchema,
} from '@/schema/bebot';
import { ResponseMetaPaginationSchema } from '@/schema/common';
import { z } from 'zod';

export type IChatRoomRequestPayload = z.infer<typeof chatroomRequestSchema>;
export type IChatRoomResponsePayload = z.infer<typeof chatroomResponseSchema>;
export type IUpdateChatRoomRequestPayload = z.infer<
  typeof updateChatroomRequestSchema
>;
export type IUpdateChatRoomResponsePayload = z.infer<
  typeof updateChatroomResponseSchema
>;

export type ICreateChatRoomRequestPayload = z.infer<
  typeof createChatroomRequestSchema
>;
export interface ICreateChatRoomResponsePayload {
  server_response: string;
  success: boolean;
  data: string;
}

export interface IDeleteChatRoomRequestPayload {
  chat_room_ids: string;
}

export interface IDeleteChatRoomResponsePayload {
  message: string;
}

export interface IChatroomAutoGenerateRequestPayload {
  chat_room_id: string;
  chat: string;
  // file_id: string;
  remaining_tokens: number;
}

export interface IChatRoomAutoGenerateResponsePayload {
  success: boolean;
  server_response: string;
  message: string;
  chat_room_id: string;
  title: string;
}

export type IAddNotesToChatRequestPayload = z.infer<
  typeof addNotesToChatSchema
>;
export interface IAddNotesToChatResponsePayload {
  success: boolean;
  message: string;
}

export interface IReferenceClickPayload {
  chat_room_id: string;
  file_details: {
    file_id: string;
    file_name: string;
    file_url: string;
  };
  page: string;
  query_sentence: string[];
}

export interface IQueryParams {
  chat_room_id: string;
  query: string;
  mode: string;
  source: string;
}

export interface ChatModel {
  _id: string;
  model: string;
  name: string;
  description: string | null;
  max_tokens?: string | null;
  context_window_token: number | null;
  is_active: boolean;
  provider?: string | null;
  provider_image_url: string | null;
}

export interface IChatModelsResponse {
  success: boolean;
  server_response: boolean;
  data: ChatModel[];
  metadata: z.infer<typeof ResponseMetaPaginationSchema>;
}
