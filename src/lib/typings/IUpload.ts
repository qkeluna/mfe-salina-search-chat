export type UploadedFileProps = {
  type: 'file' | 'link' | 'video';
  duration: string;
  durationInSec?: number;
  title: string;
  to_be_summarized?: boolean;
  id: number;
  done?: boolean;
  processId?: string;
  fileId?: string;
  chatroomId?: string;
  currentStatus?: string;
  project_id?: string;
} & (
  | { type: 'file'; file: File }
  | { type: 'link'; link: string }
  | { type: 'video'; file?: File; blobLink?: string }
);

export type UploadedProps = {
  currentChatRoomId?: string;
  uploadedTo?: string; // where the files should be displayed
  UploadedFiles: UploadedFileProps[];
};

export type LinkProps = {
  type?: 'link';
  duration?: string;
  title?: string;
  link: string;
  to_be_summarized?: boolean;
};

export interface IPart {
  PartNumber: number;
  ETag: string;
}
