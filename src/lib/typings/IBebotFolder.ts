import { chatroomSchema } from '@/schema/bebot';
import { ResponseMetaSchema } from '@/schema/common';
import { z } from 'zod';
import { IAgent } from './IAgentHomepage';

export interface IFolderFile {
  _id?: string;
  file_type?: string;
  date_created: string;
  date_updated?: string;
  file_id?: string;
  file_name: string;
  page_number: number;
  is_default: boolean;
  path: string;
}

export interface INoteFile {
  id?: string;
}

export type FolderType = 'chat_room' | 'agent' | 'notes' | 'file';

export type IChatroomSchema = z.infer<typeof chatroomSchema>;

export type IFolder = {
  date_created: string;
  date_updated: null | string;
  files: Array<IFolderFile>;
  agents: Array<IAgent>;
  notes: Array<INoteFile>;
  folder_name: string;
  user_id: string;
  _id: string;
  folder_type: FolderType;
  chat_rooms: Array<IChatroomSchema>;
} & { folderType?: FolderType };

export type FoldersSort =
  | 'date-created-asc'
  | 'date-created-desc'
  | 'file-name-asc'
  | 'file-name-desc'
  | 'page-number-desc'
  | 'page-number-asc';

export interface IFolderRequestPayload {
  folder_type?: FolderType;
  folder_sort?: FoldersSort;
  file_sort?: string;
  limit?: number;
  page?: number;
  folder_name?: string;
  folder_id?: string;
}

export interface IFolderResponsePayload {
  success: boolean;
  data: IFolder[];
  meta: z.infer<typeof ResponseMetaSchema>;
}

export interface IAddFolderRequestPayload {
  folder_name: string;
  file_ids?: Array<string>;
  description?: string;
  folder_type?: 'chat_room' | 'agent' | 'notes' | 'file';
}

export interface IAddFolderResponsePayload {
  success: boolean;
}

export interface IUpdateFolderRequestPayload {
  folder_id: string;
  new_folder_id?: string;
  folder_name?: string;
  file_ids?: Array<string>;
  agents_id?: Array<string>;
  note_ids?: Array<string>;
  chat_room_ids?: Array<string>;
  method?: 'add' | 'remove' | 'move';
  folder_type?: 'chat_room' | 'file' | 'notes' | 'agent';
}

export interface IUpdateFolderResponsePayload {
  success: boolean;
}

export interface IDeleteFolderRequestPayload {
  folder_id: string;
}

export interface IDeleteFolderResponsePayload {
  success: boolean;
}
