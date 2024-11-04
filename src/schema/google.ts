import { z } from 'zod';

// Google Auth Response
export const GoogleAuthResponseSchema = z.object({
  access_token: z.string(),
  authuser: z.string(),
  expires_in: z.string(),
  prompt: z.string(),
  scope: z.string(),
  token_type: z.string(),
  hd: z.string().optional(),
});

// Google User
export const GoogleUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  verified_email: z.string(),
  name: z.string(),
  given_name: z.string(),
  family_name: z.string(),
  picture: z.string(),
  locale: z.string(),
});

// Google Unauthenticated Response
export const GoogleUnauthenticatedResponseSchema = z.object({
  error: z.object({
    code: z.number(),
    message: z.string(),
    status: z.string(),
  }),
});
