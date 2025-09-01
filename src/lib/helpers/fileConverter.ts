import { MINIMUM_DURATION } from '../constants';
import { UploadedFileProps } from '../typings/IUpload';
import {
  fileTypeChecker,
  secondsToDuration,
  uploadFileTypeChecker,
  videoFileTypeChecker,
} from './stringHelpers';

export const convertFileToUploadedFileProps = (
  file: File,
): Promise<UploadedFileProps> => {
  return new Promise((resolve, reject) => {
    // Check if video file
    if (videoFileTypeChecker(file.name)) {
      // Handle video/audio files
      const videoUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.src = videoUrl;

      video.onloadedmetadata = () => {
        const { duration } = video;

        if (duration < MINIMUM_DURATION) {
          // Revoke the blob URL on early reject to prevent leaks
          URL.revokeObjectURL(videoUrl);
          reject(
            new Error(
              `Video duration must be at least ${MINIMUM_DURATION} seconds`,
            ),
          );
          return;
        }

        const uploadedFile: UploadedFileProps = {
          title: file.name,
          id: Date.now() + Math.random(),
          type: 'video',
          duration: secondsToDuration(duration),
          durationInSec: duration,
          file,
          blobLink: videoUrl,
          to_be_summarized: true,
          transcription_name: file.name,
        };

        // Note: we keep the blob URL alive here since blobLink is in use
        resolve(uploadedFile);
      };

      video.onerror = () => {
        // Revoke on load error as well
        URL.revokeObjectURL(videoUrl);
        reject(new Error(`Failed to load video metadata for ${file.name}`));
      };

      return;
    }

    // Check if document file
    if (fileTypeChecker(file.name)) {
      const uploadedFile: UploadedFileProps = {
        title: file.name,
        id: Date.now() + Math.random(),
        type: 'file',
        duration: '',
        file,
        to_be_summarized: true,
      };

      resolve(uploadedFile);
      return;
    }

    // If file type is not supported
    reject(new Error(`Unsupported file type: ${file.name}`));
  });
};
export const convertFilesToUploadedFileProps = (
  files: File[],
): Promise<UploadedFileProps[]> => {
  const promises = files.map((file) => convertFileToUploadedFileProps(file));
  return Promise.all(promises);
};

export const getActualFileType = (
  fileName: string,
): 'file' | 'video' | 'audio' => {
  if (videoFileTypeChecker(fileName)) {
    return uploadFileTypeChecker(fileName).toLowerCase() as 'video' | 'audio';
  }
  if (fileTypeChecker(fileName)) {
    return 'file';
  }
  return 'file'; // default fallback
};
