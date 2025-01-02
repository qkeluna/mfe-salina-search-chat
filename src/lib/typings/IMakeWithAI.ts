import {
  getMakeWithAiAgentsRequestSchema,
  getMakeWithAiAgentsResponseSchema,
  makeWithAiAgentsSchema,
} from '@/schema/agent';
import { z } from 'zod';

export type IMakeWithAIAgent = z.infer<typeof makeWithAiAgentsSchema>;
export type IMakeWithAIAgentsRequestPayload = z.infer<
  typeof getMakeWithAiAgentsRequestSchema
>;
export type IMakeWithAIAgentsResponsePayload = z.infer<
  typeof getMakeWithAiAgentsResponseSchema
>;
