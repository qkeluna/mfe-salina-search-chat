export interface IVid {
  duration: string;
  type: 'video' | 'file' | 'link';
  title: string;
  id: number;
  blobLink?: string;
  file?: any;
  to_be_summarized?: boolean;
  link?: string;
  currentChatRoomId?: string;
}
export type FileFromComputerProps = {
  duration: string;
  type?: string;
  title: string;
  id: number;
  link?: string;
  file?: any;
};

export interface ILinkUpload {
  url: string;
  error: string;
  isOnLimit: string;
  validLinks: Array<IVid>;
  exist: boolean;
}
