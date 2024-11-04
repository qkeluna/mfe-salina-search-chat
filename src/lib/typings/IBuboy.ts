import {
  getChatAgentMessagePayload,
  chatThreadIdSchema,
  getChatAgentMessageSchema,
  getChatAgentMessageResponse,
  getBuboySubscriptionPayload,
  getBuboySubscriptionSchema,
  getBuboySubscriptionResponse,
  referenceFileResponseSchema,
  agentFileResponseSchema,
} from '@/schema/buboy';
import { z } from 'zod';

export type IGetChatAgentMessagePayload = z.infer<
  typeof getChatAgentMessagePayload
>;
export type IChatThreadIdSchema = z.infer<typeof chatThreadIdSchema>;
export type IGetChatAgentMessageSchema = z.infer<
  typeof getChatAgentMessageSchema
>;
export type IGetChatAgentMessageResponse = z.infer<
  typeof getChatAgentMessageResponse
>;

export type IGetBuboySubscriptionPayload = z.infer<
  typeof getBuboySubscriptionPayload
>;

export type IGetBuboySubscriptionSchema = z.infer<
  typeof getBuboySubscriptionSchema
>;

export type IgetBuboySubscriptionResponse = z.infer<
  typeof getBuboySubscriptionResponse
>;

export interface IReferenceFileRequest {
  file_id: string;
}

export type IReferenceFileResponse = z.infer<
  typeof referenceFileResponseSchema
>;

export interface IAgentFilesRequest {
  agent_id: string;
  file_id?: string;
}

export type IAgentFilesResponse = z.infer<typeof agentFileResponseSchema>;
