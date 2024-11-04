import {
  chatHistoryRequestSchema,
  chatHistoryResponseSchema,
  chatHistorySchema,
} from '@/schema/salina';
import { z } from 'zod';

export type IChatHistoryRequestPayload = z.infer<
  typeof chatHistoryRequestSchema
>;

export type IChatHistoryResponsePayload = z.infer<
  typeof chatHistoryResponseSchema
>;

export type IchatHistorySchema = z.infer<typeof chatHistorySchema>;
