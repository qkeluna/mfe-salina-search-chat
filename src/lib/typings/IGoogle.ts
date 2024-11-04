import {
  GoogleAuthResponseSchema,
  GoogleUnauthenticatedResponseSchema,
  GoogleUserSchema,
} from '@/schema/google';
import { z } from 'zod';

export type IGoogleAuthResponse = z.infer<typeof GoogleAuthResponseSchema>;
export type IGoogleUser = z.infer<typeof GoogleUserSchema>;
export type IGoogleUnauthenticatedResponse = z.infer<
  typeof GoogleUnauthenticatedResponseSchema
>;
