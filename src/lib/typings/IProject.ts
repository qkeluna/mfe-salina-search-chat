// Project

export interface IProject {
  id: string;
  name: string;
  files: string[];
  chat_room_ids: string[];
  description: string;
  created_at: string;
  updated_at: string;
}

// Create Project

export interface ICreateProjectRequestPayload {
  name: string;
  description: string;
  files: string[];
  chat_room_ids: string[];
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
}
