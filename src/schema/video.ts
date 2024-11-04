export interface IVideo {
  id: string;
  video_url: string;
  audio_url: string;
  file_name: string;
  source_file_type: string;
  created_at: string;
  video_base64?: string | ArrayBuffer | Blob | null;
  audio_base64?: string | ArrayBuffer | Blob | null;
  thumbnail?: string;
  bebot_room_id?: string;
}
