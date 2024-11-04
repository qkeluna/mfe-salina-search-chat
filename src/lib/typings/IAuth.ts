/* eslint-disable import/no-extraneous-dependencies */
import {
  ChangePasswordSchema,
  ChangePasswordFormSchema,
  ForgotPasswordFormSchema,
  ForgotPasswordSchema,
  LoginFormSchema,
  LoginResponseSchema,
  LoginSchema,
  RegisterFormSchema,
  RegisterSchema,
  LogoutRequestSchema,
  UpdateRequestPayloadSchema,
  CaptchaRequestSchema,
  ResendVerify,
  TokenSchema,
} from '@/schema/auth';
import { z } from 'zod';

export type ICaptchaRequest = z.infer<typeof CaptchaRequestSchema>;
export type ILogin = z.infer<typeof LoginSchema>;
export type ILoginResponse = z.infer<typeof LoginResponseSchema>;
export type ILoginForm = z.infer<typeof LoginFormSchema>;

export type IRegister = z.infer<typeof RegisterSchema>;
export type IRegisterForm = z.infer<typeof RegisterFormSchema>;

export type IForgotPassword = z.infer<typeof ForgotPasswordSchema>;
export type IForgotPasswordForm = z.infer<typeof ForgotPasswordFormSchema>;

export type IChangePassword = z.infer<typeof ChangePasswordSchema>;
export type IChangePasswordForm = z.infer<typeof ChangePasswordFormSchema>;

export type ILogoutRequest = z.infer<typeof LogoutRequestSchema>;
export type IUpdateRequestSchema = z.infer<typeof UpdateRequestPayloadSchema>;

export type IResendVerify = z.infer<typeof ResendVerify>;

export type IToken = z.infer<typeof TokenSchema>;
