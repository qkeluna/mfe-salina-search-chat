export const transcriptionProcessLang = {
  createProcessID: 'Initializing process',
  createS3Link: 'Preparing upload links',
  transcodeVerify: 'Verifying uploads',
  transcoding: (fileType: string) => {
    return `Transcoding ${fileType}`;
  },
  uploadS3: 'Uploading audio',
  completeUpload: 'Completing upload',
  createFileID: 'Creating file',
  pushTranscription: 'Preparing your transcript',
  error: (error: string) => {
    return `Error ${error}`;
  },
};
