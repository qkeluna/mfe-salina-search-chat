import {
  abortUploadRequestPayload,
  completeUploadRequestSchema,
  getFileUploadUrlRequestSchema,
  getFileUploadUrlResponseSchema,
  partSchema,
} from '@/schema/buboy';
import { z } from 'zod';

export type IPart = z.infer<typeof partSchema>;
export type IUploadUrl = z.infer<typeof getFileUploadUrlResponseSchema>;

export type IBuboyUploadUrlRequestPayload = z.infer<
  typeof getFileUploadUrlRequestSchema
>;

export type IBuboyUploadUrlResponsePayload = z.infer<
  typeof getFileUploadUrlResponseSchema
>;

export type IBuboyCompleteUploadRequestPayload = z.infer<
  typeof completeUploadRequestSchema
>;

export interface IBuboyCompleteUploadResponsePayload {
  success: boolean;
}

export interface IBuboyPresignedUrlRequestPayload {
  file_path: string;
}

export interface IBuboyPresignedUrlResponsePayload {
  success: boolean;
  data: string;
}

export type IBuboyAbortUploadRequestPayload = z.infer<
  typeof abortUploadRequestPayload
>;

export interface IBuboyAbortUploadResponsePayload {
  success: boolean;
}
