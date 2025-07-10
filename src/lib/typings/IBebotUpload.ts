import {
  uploadProgressResponseSchema,
  uploadResponseSchema,
} from '@/schema/bebot';
import { z } from 'zod';
import { ILogsParams } from './IGeolocation';

export interface IUploadRequestPayload extends ILogsParams {
  file_upload: Array<File>;
  platform?: 'unified';
  to_be_summarized?: boolean;
  chat_room_id?: string;
  agent_chat_thread_id?: string;
  project_id?: string;
}
export type IUploadResponsePayload = z.infer<typeof uploadResponseSchema>;

export interface IUploadProgressRequestPayload {
  file_id: string;
}

export interface IProcessReferencePayload {
  reference_id: string;
  type: string;
}

export type IUploadProgressResponsePayload = z.infer<
  typeof uploadProgressResponseSchema
>;

export interface IGetUrlRequestPayload {
  file_id: string;
  limit?: number;
  page?: number;
}
