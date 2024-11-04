export interface IContextClearRequestPayload {
  file_id?: string;
  chat_room_id?: string;
  message?: string;
  user_id?: string;
  // chatbot
  _id?: string;
  chat_thread_id?: string;
  is_context_cleared?: boolean;
}

export interface IContextClearResponsePayload {
  success: boolean;
}
