import { fileSchema, getfileResponseSchema } from '@/schema/bebot';
import { z } from 'zod';

export type IFiles = z.infer<typeof fileSchema>;

export type IFilesSideBar = Pick<
  IFiles,
  | 'performance_metadata'
  | 'shared_with'
  | '_id'
  | 'date_created'
  | 'date_updated'
  | 'file_name'
  | 'file_size'
  | 'file_type'
  | 'page_number'
  | 'platform'
  | 'thumbnail_sources'
  | 'token_count'
  | 'transcription_id'
  | 'uploaded_by'
  | 'date_updated'
  | 'date_updated'
  | 'date_updated'
  | 'date_updated'
  | 'date_updated_in_milvus'
> & {
  character_count: string;
  is_used: boolean;
  status: String;
  status_message: String;
  vertical_chunks: String[];
};

export type IFilesResponse = z.infer<typeof getfileResponseSchema>;

export type GetFilesPayload = {
  sort?:
    | 'date-created-desc'
    | 'date-created-asc'
    | 'file-name-asc'
    | 'file-name-desc';
  page: number;
  limit?: number;
  platform?: string;
  file_name?: string;
  file_type?: string;
  folder_id?: string;
};

export type UpadateFilePayload = {
  file_name: string;
  file_id: string;
};
