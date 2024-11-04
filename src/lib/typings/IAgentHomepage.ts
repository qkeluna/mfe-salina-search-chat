import {
  agentHomepageRequestSchema,
  agentHomepageResponseSchema,
  agentSchema,
  agentTagRequestSchema,
  agentTagResponseSchema,
  agentTagsRequestSchema,
  agentTagsResponseSchema,
  agentsFilter,
  agentsSort,
} from '@/schema/agent';
import { z } from 'zod';

export type IAgent = z.infer<typeof agentSchema>;

export type IAgentHompageRequestPayload = z.infer<
  typeof agentHomepageRequestSchema
>;

export type IAgentHomepageResponsePayload = z.infer<
  typeof agentHomepageResponseSchema
>;

export type IAgentTagsRequestPayload = z.infer<typeof agentTagsRequestSchema>;
export type IAgentTagsResponsePayload = z.infer<typeof agentTagsResponseSchema>;

export type IAgentTagRequestPayload = z.infer<typeof agentTagRequestSchema>;
export type IAgentTagResponsePayload = z.infer<typeof agentTagResponseSchema>;

export type IAgentsFilter = z.infer<typeof agentsFilter>;
export type IAgentsSort = z.infer<typeof agentsSort>;

export interface IDeleteAgentRequestPayload {
  _id: string;
}
