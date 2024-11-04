import { z } from 'zod';
import {
  addAgentSchema,
  agentLikesSchema,
  agentStatsSchema,
  getAgentLikesResponseSchema,
  getAgentLikesSchema,
  getAgentsListSchema,
  shareAgentMessageSchema,
  shareAgentMessagesResponseSchema,
  shareAgentResponseSchema,
  shareAgentSchema,
} from '@/schema/agent';

export type IShareAgentRequestPayload = z.infer<typeof shareAgentSchema>;

export type IShareAgentResponsePayload = z.infer<
  typeof shareAgentResponseSchema
>;

export type IAddAgentRequestPayload = z.infer<typeof addAgentSchema>;

export type IAddAgentResponsePayload = {
  agent_id?: string;
  success: boolean;
  server_response: string;
};

export type IAgentStatsRequestPayload = z.infer<typeof agentStatsSchema>;

export type IAgentStatsResponsePayload = {
  success: boolean;
  server_response: string;
};

export type IAgentLikesRequestPayload = z.infer<typeof agentLikesSchema>;
export type IAgentLikesResponsePayload = {
  success: boolean;
  server_response: string;
  message: string;
};

export type IGetAgentLikesRequestPayload = z.infer<typeof getAgentLikesSchema>;
export type IGetAgentsLikesResponsePayload = z.infer<
  typeof getAgentLikesResponseSchema
>;

export type IGetAgentsListRequestPayload = z.infer<typeof getAgentsListSchema>;
export type IGetAgentsListResponsePayload = {
  success: boolean;
  is_added: boolean;
};

export type IGetShareAgentMessagesRequestPayload = z.infer<
  typeof shareAgentMessageSchema
>;

export type IGetShareAgentMessagesResponsePayload = z.infer<
  typeof shareAgentMessagesResponseSchema
>;
