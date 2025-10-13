import { IChatroomSchema, IFolderFile } from './IBebotFolder';

export type ProjectSort =
  | 'date-created-asc'
  | 'date-created-desc'
  | 'date-updated-asc'
  | 'date-updated-desc'
  | 'project-name-asc'
  | 'project-name-desc';

export interface INoteObject {
  _id: string;
  title: string;
  content: string;
  created_by: string;
  date_created: string;
  date_updated: string;
  tags: string[];
}

// Project
export interface IProject {
  id: string;
  name: string;
  files: string[];
  file_objects: IFolderFile[];
  chat_room_ids: string[];
  chat_rooms: IChatroomSchema[];
  note_objects: INoteObject[];
  note_ids: string[];
  description: string;
  created_at: string;
  updated_at: string;
  total_file_size: number;
  project_instructions: string;
}

// Create Project

export interface ICreateProjectRequestPayload {
  name: string;
  description: string;
  files: string[];
  chat_room_ids: string[];
  project_instructions?: string;
}

export interface ICreateProjectResponsePayload {
  success: boolean;
  server_response: string;
  data: IProject;
}

// Get Project

export interface IGetProjectRequestPayload {
  project_id?: string;
  project_name?: string;
  page?: number;
  per_page?: number;
  sort?: ProjectSort;
}

export interface IGetProjectResponsePayload {
  success: boolean;
  server_response: string;
  data: IProject[];
  metadata: {
    total: number;
    count: number;
    per_page: number;
    current_page: number;
    total_pages: number;
  };
}

// Update Project

export interface IUpdateProjectRequestPayload {
  id: string;
  name?: string;
  description?: string;
  files?: string[];
  chat_room_ids?: string[];
  project_instructions?: string;
}

export interface IUpdateProjectFilesRequestPayload {
  id: string;
  file_ids?: string[];
  action: 'add' | 'remove';
  // add_files?: string[];
  // remove_files?: string[];
}

export interface IUpdateProjectNotesRequestPayload {
  id: string;
  add_notes?: string[];
  remove_notes?: string[];
}

export interface IUpdateProjectRoomsRequestPayload {
  id: string;
  add_chat_rooms?: string[];
  remove_chat_rooms?: string[];
}
