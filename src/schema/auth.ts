/* eslint-disable import/no-extraneous-dependencies */
import { z } from 'zod';
import { ResponseSchema } from './common';
import { UserSchema } from './user';

// Login
export const LoginSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().optional(),
  // account_type: z.enum(['twygr', 'google']),
  account_type: z.string(),
  id_token: z.string().optional(),
  google_access_token: z.string().optional(),
});

export const LoginResponseSchema = ResponseSchema.omit({
  data: true,
}).extend({
  data: UserSchema,
});

export const LoginFormSchema = LoginSchema.required({
  email: true,
  password: true,
}).omit({
  account_type: true,
  id_token: true,
});

// Register
export const RegisterSchema = z.object({
  username: z.string().optional(),
  captcha: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(6),
  address: z.string().optional(),
  // account_type: z.enum(['twygr', 'google']),
  account_type: z.string(),
  id_token: z.string().optional(),
  google_access_token: z.string().optional(),
  app_source: z.string(),
  share_id: z.string().optional(),
});

export const RegisterFormSchema = RegisterSchema.omit({
  account_type: true,
  google_access_token: true,
  id_token: true,
  app_source: true,
});

export const CaptchaRequestSchema = z.object({
  captcha: z.string().optional().nullable(),
});

// Forgot Password
export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
  app_source: z.string(),
});

export const ForgotPasswordFormSchema = ForgotPasswordSchema.omit({
  app_source: true,
});

export const ChangePasswordSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const ChangePasswordFormSchema = ChangePasswordSchema.extend({
  confirm: z.string(),
}).refine((data) => data.password === data.confirm, {
  message: 'Confirm Password must be same as Password',
  path: ['confirm'],
});

// Logout
export const LogoutRequestSchema = z.object({
  access_token: z.string(),
});

// Update user
export const UpdateRequestPayloadSchema = z.object({
  first_name: z.string(),
  last_name: z.string(),
  old_password: z.string().optional(),
  password: z.string().optional(),
});

// Resend email verification
export const ResendVerify = z.object({
  email: z.string(),
  app_source: z.string(),
});

export const TokenSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
});
