export interface IContextClearRequestPayload {
  _id: string;
  chat_thread_id: string;
  is_context_cleared: boolean;
}

export interface IContextClearResponsePayload {
  success: boolean;
}
