export type TranscoderStatus = 'loaded' | 'terminated' | '';

export interface Transcoder {
  isLoaded: boolean;
  reload: () => void;
  checkLogs: (
    progress_callback: (count: number) => void,
    message_callback: (text: string) => void,
    error_callback: (text: string) => void,
  ) => void;
  processMedia: (file: File) => Promise<Uint8Array>;
  terminate: (deleteInstance?: boolean) => void;
  onStatusChange: (callback: (status: TranscoderStatus) => void) => void;
}
