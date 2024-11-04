import React from 'react';

type PerWordTramscription = {
  word_segment_idx: boolean;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
};

export type CloseCaptionCounter = {
  text: string;
  startTimeInSec?: number;
  endTimeInSec?: number;
};

export interface IProcessVid {
  _id: string;
  chapterization?: string;
  summary_transcribe_content?: string;
  transcription_name: string;
  video_source: string;
  upload_file_type?: any;
  transcribe_content?: any;
  transcribe_language?: any;
  time_processed?: any;
  progress_bar: Progressbar;
  file_type: string;
  process_status: string;
  is_youtube_cc: boolean;
  created_by: string;
  updated_by?: any;
  date_created: string;
  date_updated: string;
  manual_transcribe_timestamps: any[];
  manual_transcribe_content: string;
  is_manual: boolean;
  length_duration: number;
  download_speed_in_bytes: number;
  estimated_time_processed?: any;
  file_size_in_bytes: number;
  upload_speed_in_bytes: number;
  translations_count: number;
  timestamps_length?: any;
  proofread_timestamps_count: number;
  file_id?: string;
  chatroomId?: string;
  transcribe_word_timestamps?: PerWordTramscription[];
}

export interface Progressbar {
  percentDone: string;
  speed: string;
  percentDoneAsNumber: number;
}

export interface IVidProcess {
  _id?: string;
  name?: string;
  link: string;
  fileType?: string;
  model: string;
}

export interface IActionAccordion {
  type: string;
  component: React.ReactNode;
}
