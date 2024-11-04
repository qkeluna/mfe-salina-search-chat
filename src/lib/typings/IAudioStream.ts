export interface IAudioStreamRequestPayload {
  process_id: string;
}

export interface IAudioStreamResponsePayload {
  success: boolean;
  server_response: string;
  data: {
    audio_stream_url: string;
  };
}
